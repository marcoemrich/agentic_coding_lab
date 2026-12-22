/**
 * MHPCO — Most Honorable Privileged Claims Office for Magical Risks
 * and Cursed Items. Domain logic for quoting premiums and processing
 * damage claims.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Customer {
  yearsWithMHPCO: number;
}

export interface QuoteItem {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export type Step =
  | { op: "quote"; items: QuoteItem[] }
  | { op: "claim"; policy: number; incident: Incident };

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export type StepResult =
  | { premium: number }
  | { payout: number; remainingCap: number };

export interface Output {
  results: StepResult[];
}

// ---------------------------------------------------------------------------
// Price list
// ---------------------------------------------------------------------------

interface MainPrice {
  value: number;
  premium: number;
}

const MAIN_PRICES: Record<string, MainPrice> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
};

const COMPONENT_TYPES = new Set(["rune", "moonstone"]);

const COMPONENT_VALUE = 250;
const COMPONENT_PREMIUM = 25;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

const CURSED_SURCHARGE = 0.5; // +50 %
const HIGH_ENCHANTMENT_SURCHARGE = 0.3; // +30 % (enchantment level >= 5)
const HIGH_ENCHANTMENT_THRESHOLD = 5;
const LOYALTY_DISCOUNT = 0.2; // -20 % (>= 2 years with MHPCO)
const LOYALTY_YEARS = 2;
const FIRST_INSURANCE_SURCHARGE = 0.1; // +10 %
const REPEAT_CONTRACT_DISCOUNT = 0.15; // -15 % on each contract after the first
const PROCESSING_FEE = 5;

const CLAIM_ENCHANTMENT_THRESHOLD = 8; // >= 8 -> 50 % reimbursement
const CLAIM_HIGH_ENCHANTMENT_RATE = 0.5;
const DRAGON_MATERIAL = "dragon";
const DEDUCTIBLE = 100; // per damage event
const CAP_FACTOR = 2; // total payout cap = 2 x insurance sum

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isComponent(type: string): boolean {
  return COMPONENT_TYPES.has(type);
}

function isCursed(item: QuoteItem): boolean {
  return item.cursed === true;
}

function enchantmentOf(item: QuoteItem): number {
  return item.enchantment ?? 0;
}

function isHighlyEnchanted(item: QuoteItem): boolean {
  return enchantmentOf(item) >= HIGH_ENCHANTMENT_THRESHOLD;
}

/** Per-item risk surcharge fraction (cursed and/or highly enchanted). */
function itemSurchargeRate(item: QuoteItem): number {
  let rate = 0;
  if (isCursed(item)) rate += CURSED_SURCHARGE;
  if (isHighlyEnchanted(item)) rate += HIGH_ENCHANTMENT_SURCHARGE;
  return rate;
}

function isDragonMaterial(material?: string): boolean {
  if (!material) return false;
  return material.toLowerCase().includes(DRAGON_MATERIAL);
}

/** Tolerance for floating-point noise before rounding. */
const EPSILON = 1e-9;

/** Round in the MHPCO's favor: premiums up, payouts down. */
const roundUp = (amount: number): number => Math.ceil(amount - EPSILON);
const roundDown = (amount: number): number => Math.floor(amount + EPSILON);

// ---------------------------------------------------------------------------
// Quoting
// ---------------------------------------------------------------------------

/** Insurance value of a single item (in G). */
export function itemValue(item: QuoteItem): number {
  if (isComponent(item.type)) return COMPONENT_VALUE;
  const price = MAIN_PRICES[item.type];
  return price ? price.value : 0;
}

/** Total insurance sum of a list of items (in G). */
export function insuranceSum(items: QuoteItem[]): number {
  return items.reduce((sum, item) => sum + itemValue(item), 0);
}

/** Base premium for a single main (non-component) item. */
function mainItemBasePremium(item: QuoteItem): number {
  const price = MAIN_PRICES[item.type];
  const base = price ? price.premium : 0;
  return base * (1 + itemSurchargeRate(item));
}

/**
 * Base premium for the items, taking the "building block of 3 alike
 * components" special offer into account, plus per-item risk surcharges
 * for cursed and highly enchanted items.
 */
function itemsBasePremium(items: QuoteItem[]): number {
  let total = 0;

  const components: QuoteItem[] = [];
  for (const item of items) {
    if (isComponent(item.type)) {
      components.push(item);
    } else {
      total += mainItemBasePremium(item);
    }
  }

  // Group components by type: full blocks of 3 alike cost 60 G,
  // leftovers cost 25 G each. Surcharges apply per component item
  // on its nominal base premium.
  const byType = new Map<string, QuoteItem[]>();
  for (const component of components) {
    const list = byType.get(component.type) ?? [];
    list.push(component);
    byType.set(component.type, list);
  }

  for (const list of byType.values()) {
    const blocks = Math.floor(list.length / BLOCK_SIZE);
    const remainder = list.length % BLOCK_SIZE;
    total += blocks * BLOCK_PREMIUM + remainder * COMPONENT_PREMIUM;
    for (const component of list) {
      total += COMPONENT_PREMIUM * itemSurchargeRate(component);
    }
  }

  return total;
}

export interface QuoteContext {
  customer: Customer;
  /** Number of contracts the customer has already signed (before this one). */
  contractsSigned: number;
}

/** Total premium (in G) for insuring the given list of items. */
export function quotePremium(
  items: QuoteItem[],
  context: QuoteContext
): number {
  let premium = itemsBasePremium(items);

  // Long-standing customers receive a loyalty discount.
  if (context.customer.yearsWithMHPCO >= LOYALTY_YEARS) {
    premium *= 1 - LOYALTY_DISCOUNT;
  }

  // The first insurance ever carries an initial assessment surcharge;
  // every contract after the first receives a discount. A customer
  // with prior business (>= 1 year with MHPCO, or an earlier contract
  // in this scenario) is past their first insurance.
  const hasPriorBusiness =
    context.customer.yearsWithMHPCO > 0 || context.contractsSigned > 0;
  if (!hasPriorBusiness) {
    premium *= 1 + FIRST_INSURANCE_SURCHARGE;
  } else {
    premium *= 1 - REPEAT_CONTRACT_DISCOUNT;
  }

  premium += PROCESSING_FEE;

  // Rounded to whole G in the MHPCO's favor.
  return roundUp(premium);
}

// ---------------------------------------------------------------------------
// Claims
// ---------------------------------------------------------------------------

export interface Policy {
  items: QuoteItem[];
  insuranceSum: number;
  remainingCap: number;
}

export function createPolicy(items: QuoteItem[]): Policy {
  const sum = insuranceSum(items);
  return { items, insuranceSum: sum, remainingCap: sum * CAP_FACTOR };
}

function isDragonItem(item: QuoteItem): boolean {
  return isDragonMaterial(item.material);
}

/**
 * Reimbursement rate for damage to the given item type according to
 * the policy: dragon material is fully reimbursed, enchantment level
 * >= 8 is reimbursed at 50 %, everything else fully.
 */
function reimbursementRate(policy: Policy, itemType: string): number {
  const matching = policy.items.filter((item) => item.type === itemType);
  if (matching.length === 0) return 1;
  if (matching.some(isDragonItem)) return 1;
  if (matching.some((item) => enchantmentOf(item) >= CLAIM_ENCHANTMENT_THRESHOLD)) {
    return CLAIM_HIGH_ENCHANTMENT_RATE;
  }
  return 1;
}

/** Process one damage event (claim) against a policy, mutating its cap. */
export function processClaim(policy: Policy, incident: Incident): StepResult {
  let reimbursable = 0;
  for (const damage of incident.damages) {
    reimbursable += damage.amount * reimbursementRate(policy, damage.itemType);
  }

  // Deductible of 100 G per damage event.
  let payout = reimbursable - DEDUCTIBLE;
  if (payout < 0) payout = 0;

  // Rounded to whole G in the MHPCO's favor (payouts down).
  payout = roundDown(payout);

  // The total payout per policy is capped at twice the insurance sum.
  payout = Math.min(payout, policy.remainingCap);
  policy.remainingCap -= payout;

  return { payout, remainingCap: policy.remainingCap };
}

// ---------------------------------------------------------------------------
// Scenario processing
// ---------------------------------------------------------------------------

export function runScenario(scenario: Scenario): Output {
  const results: StepResult[] = [];
  const policies: Policy[] = [];
  let contractsSigned = 0;

  for (const step of scenario.steps) {
    if (step.op === "quote") {
      const premium = quotePremium(step.items, {
        customer: scenario.customer,
        contractsSigned,
      });
      contractsSigned += 1;
      policies.push(createPolicy(step.items));
      results.push({ premium });
    } else {
      const policy = policies[step.policy];
      if (!policy) {
        throw new Error(`Claim references unknown policy index ${step.policy}`);
      }
      results.push(processClaim(policy, step.incident));
    }
  }

  return { results };
}
