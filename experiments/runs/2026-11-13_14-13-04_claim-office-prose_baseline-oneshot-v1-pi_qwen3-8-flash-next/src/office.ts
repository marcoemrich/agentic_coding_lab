/**
 * MHPCO — Most Honorable Privileged Claims Office for Magical Risks and
 * Cursed Items. Domain logic for quoting premiums and processing claims.
 *
 * Quoting a premium
 * -----------------
 * Price list (insurance value / base premium, in G):
 *   sword  1000 / 100
 *   amulet  600 /  60
 *   staff   800 /  80
 *   potion  400 /  40
 * Components (e.g. rune, moonstone) are insured at 250 G each with a base
 * premium of 25 G; a building block of 3 alike components is offered at a
 * special base premium of 60 G.
 *
 * Modifiers, applied in this order:
 *   - Cursed items add a 50 % risk surcharge (per item).
 *   - Highly enchanted items (enchantment >= 5) add a 30 % risk surcharge
 *     (per item).  Surcharges compound multiplicatively.
 *   - Long-standing customers (>= 2 years) receive a 20 % loyalty discount.
 *   - The first contract carries a 10 % initial assessment surcharge.
 *   - Every contract after the first carries a 15 % discount per contract
 *     (compounded: the k-th contract is discounted by 0.85^(k-1)).
 *   - A 5 G processing fee is added to the final premium.
 *
 * All amounts are rounded to whole G in the MHPCO's favor: premiums are
 * rounded up (ceil), payouts are rounded down (floor).  Arithmetic is done
 * with exact integer fractions so rounding is deterministic.
 *
 * Processing claims
 * -----------------
 *   - Damage to items made of dragon material is fully reimbursed.
 *   - Damage to other items with enchantment level >= 8 is reimbursed at
 *     50 % of the damage amount.
 *   - All other insured damage is fully reimbursed.
 *   - A deductible of 100 G applies per damage event (incident); if the
 *     reimbursed amount does not exceed the deductible, the payout is 0.
 *   - The total payout per policy is capped at twice the insurance sum;
 *     claims against the same policy share the cap.
 */

export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface ClaimStep {
  op: 'claim';
  /** Zero-based index of the quote step that created the policy. */
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

export interface Customer {
  yearsWithMHPCO: number;
}

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export type Result = QuoteResult | ClaimResult;

export interface Policy {
  items: Item[];
  insuranceSum: number;
  remainingCap: number;
}

// ---------------------------------------------------------------------------
// Price list and rules
// ---------------------------------------------------------------------------

const MAIN_ITEMS: Record<string, { insurance: number; premium: number }> = {
  sword: { insurance: 1000, premium: 100 },
  amulet: { insurance: 600, premium: 60 },
  staff: { insurance: 800, premium: 80 },
  potion: { insurance: 400, premium: 40 },
};

const COMPONENT_TYPES = new Set(['rune', 'moonstone']);
const COMPONENT_INSURANCE = 250;
const COMPONENT_SINGLE_PREMIUM = 25;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;

const CURSED_SURCHARGE: Fraction = { n: 3, d: 2 }; // +50 %
const ENCHANTMENT_SURCHARGE: Fraction = { n: 13, d: 10 }; // +30 %
const ENCHANTMENT_SURCHARGE_LEVEL = 5;
const LOYALTY_DISCOUNT: Fraction = { n: 8, d: 10 }; // -20 %
const LOYALTY_YEARS = 2;
const FIRST_CONTRACT_SURCHARGE: Fraction = { n: 11, d: 10 }; // +10 %
const CONTRACT_DISCOUNT: Fraction = { n: 85, d: 100 }; // -15 % per contract after the first
const PROCESSING_FEE = 5;

const DEDUCTIBLE = 100;
const HIGH_ENCHANTMENT_LEVEL = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT: Fraction = { n: 1, d: 2 }; // 50 %
const DRAGON_MATERIAL = 'dragon';
const CAP_FACTOR = 2;

// ---------------------------------------------------------------------------
// Exact rational arithmetic (integer fractions) for deterministic rounding
// ---------------------------------------------------------------------------

export interface Fraction {
  n: number;
  d: number;
}

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

function reduce(n: number, d: number): Fraction {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

function fromInt(v: number): Fraction {
  return { n: v, d: 1 };
}

function mul(a: Fraction, b: Fraction): Fraction {
  return reduce(a.n * b.n, a.d * b.d);
}

function add(a: Fraction, b: Fraction): Fraction {
  return reduce(a.n * b.d + b.n * a.d, a.d * b.d);
}

/** Round to whole G in the MHPCO's favor for a premium: round up (ceil). */
function ceilOf(f: Fraction): number {
  return Math.floor((f.n + f.d - 1) / f.d);
}

// ---------------------------------------------------------------------------
// Item facts
// ---------------------------------------------------------------------------

function isComponent(type: string): boolean {
  return COMPONENT_TYPES.has(type);
}

export function insuranceValue(item: Item): number {
  const main = MAIN_ITEMS[item.type];
  if (main) return main.insurance;
  if (isComponent(item.type)) return COMPONENT_INSURANCE;
  throw new Error(`Unknown item type: ${item.type}`);
}

export function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + insuranceValue(item), 0);
}

function enchantment(item: Item): number {
  return item.enchantment ?? 0;
}

/** Risk surcharge factor for a single item (cursed and/or highly enchanted). */
function riskFactor(item: Item): Fraction {
  let factor: Fraction = fromInt(1);
  if (item.cursed) factor = mul(factor, CURSED_SURCHARGE);
  if (enchantment(item) >= ENCHANTMENT_SURCHARGE_LEVEL) factor = mul(factor, ENCHANTMENT_SURCHARGE);
  return factor;
}

/** Base premium of one unit, risk-adjusted and rounded up in the MHPCO's favor. */
function riskAdjustedUnitPremium(base: number, item: Item): number {
  return ceilOf(mul(fromInt(base), riskFactor(item)));
}

// ---------------------------------------------------------------------------
// Quoting
// ---------------------------------------------------------------------------

/**
 * Total risk-adjusted base premium of the items.
 *
 * Components of the same type are priced in building blocks: every 3 alike
 * components form a block with a special base premium of 60 G (i.e. 20 G per
 * component), remaining single components cost 25 G each.  Risk surcharges
 * apply per item to its unit base premium.
 */
export function basePremium(items: Item[]): number {
  let total = fromInt(0);
  const componentsByType = new Map<string, Item[]>();
  for (const item of items) {
    const main = MAIN_ITEMS[item.type];
    if (main) {
      total = add(total, fromInt(riskAdjustedUnitPremium(main.premium, item)));
    } else if (isComponent(item.type)) {
      const group = componentsByType.get(item.type) ?? [];
      group.push(item);
      componentsByType.set(item.type, group);
    } else {
      throw new Error(`Unknown item type: ${item.type}`);
    }
  }
  for (const group of componentsByType.values()) {
    const inBlocks = Math.floor(group.length / COMPONENT_BLOCK_SIZE) * COMPONENT_BLOCK_SIZE;
    group.forEach((item, i) => {
      const unit =
        i < inBlocks
          ? COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE
          : COMPONENT_SINGLE_PREMIUM;
      total = add(total, fromInt(riskAdjustedUnitPremium(unit, item)));
    });
  }
  return total.n; // fully reduced at this point (all terms are integers)
}

/**
 * Premium for one contract.
 *
 * @param items          the insured items
 * @param yearsWithMHPCO the customer's years of business with the MHPCO
 * @param contractNumber 1-based number of this contract for the customer
 */
export function quotePremium(
  items: Item[],
  yearsWithMHPCO: number,
  contractNumber: number,
): number {
  let premium: Fraction = fromInt(basePremium(items));
  if (yearsWithMHPCO >= LOYALTY_YEARS) premium = mul(premium, LOYALTY_DISCOUNT);
  if (contractNumber === 1) {
    premium = mul(premium, FIRST_CONTRACT_SURCHARGE);
  } else {
    let discounted = premium;
    for (let i = 2; i <= contractNumber; i += 1) discounted = mul(discounted, CONTRACT_DISCOUNT);
    premium = discounted;
  }
  return ceilOf(premium) + PROCESSING_FEE;
}

// ---------------------------------------------------------------------------
// Claims
// ---------------------------------------------------------------------------

export function createPolicy(items: Item[]): Policy {
  const sum = insuranceSum(items);
  return { items, insuranceSum: sum, remainingCap: CAP_FACTOR * sum };
}

/** Whole-G reimbursement of one damage entry, rounded in the MHPCO's favor (floor). */
function reimbursement(item: Item, amount: number): number {
  if (item.material === DRAGON_MATERIAL) return Math.floor(amount);
  if (enchantment(item) >= HIGH_ENCHANTMENT_LEVEL) {
    const half = mul(fromInt(amount), HIGH_ENCHANTMENT_REIMBURSEMENT);
    return Math.floor(half.n / half.d);
  }
  return Math.floor(amount);
}

/**
 * Process one damage event (incident) against a policy.
 * The policy's remaining cap is mutated.
 */
export function processClaim(policy: Policy, incident: Incident): ClaimResult {
  let reimbursed = 0;
  for (const damage of incident.damages) {
    const item = policy.items.find((i) => i.type === damage.itemType);
    if (item) reimbursed += reimbursement(item, damage.amount);
  }
  const afterDeductible = Math.max(0, reimbursed - DEDUCTIBLE);
  const payout = Math.min(afterDeductible, policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

// ---------------------------------------------------------------------------
// Scenario processing
// ---------------------------------------------------------------------------

/**
 * Process a full scenario: steps in order, claims referring back to quote
 * steps by their zero-based step index.
 */
export function processScenario(scenario: Scenario): Result[] {
  const policyByStepIndex = new Map<number, Policy>();
  const results: Result[] = [];
  let contractNumber = 0;
  scenario.steps.forEach((step, stepIndex) => {
    if (step.op === 'quote') {
      contractNumber += 1;
      const policy = createPolicy(step.items);
      policyByStepIndex.set(stepIndex, policy);
      results.push({
        premium: quotePremium(step.items, scenario.customer.yearsWithMHPCO, contractNumber),
      });
    } else if (step.op === 'claim') {
      const policy = policyByStepIndex.get(step.policy);
      if (!policy) {
        throw new Error(`Claim references unknown policy step ${step.policy}`);
      }
      results.push(processClaim(policy, step.incident));
    } else {
      throw new Error(`Unknown op: ${String((step as Step).op)}`);
    }
  });
  return results;
}
