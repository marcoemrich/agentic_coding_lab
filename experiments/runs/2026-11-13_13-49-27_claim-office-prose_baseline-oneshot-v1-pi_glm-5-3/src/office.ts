/**
 * MHPCO — Most Honorable Privileged Claims Office for Magical Risks
 * and Cursed Items.
 *
 * Domain logic for quoting premiums and processing damage claims.
 */

// ---------------------------------------------------------------------------
// Input types (matching the normative JSON schema)
// ---------------------------------------------------------------------------

export interface ItemInput {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface QuoteStep {
  op: 'quote';
  items: ItemInput[];
}

export interface DamageInput {
  itemType: string;
  amount: number;
}

export interface ClaimStep {
  op: 'claim';
  policy: number; // zero-based index of the quote step that created the policy
  incident: {
    cause: string;
    damages: DamageInput[];
  };
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  customer: {
    yearsWithMHPCO: number;
  };
  steps: Step[];
}

// ---------------------------------------------------------------------------
// Output types
// ---------------------------------------------------------------------------

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export type StepResult = QuoteResult | ClaimResult;

export function isQuoteResult(result: StepResult): result is QuoteResult {
  return 'premium' in result;
}

export function isClaimResult(result: StepResult): result is ClaimResult {
  return 'payout' in result;
}

export interface ScenarioResult {
  results: StepResult[];
}

// ---------------------------------------------------------------------------
// Price list
// ---------------------------------------------------------------------------

interface ItemPrice {
  /** Insurance value in G. */
  value: number;
  /** Base premium in G. */
  base: number;
}

const MAIN_ITEMS: Record<string, ItemPrice> = {
  sword: { value: 1000, base: 100 },
  amulet: { value: 600, base: 60 },
  staff: { value: 800, base: 80 },
  potion: { value: 400, base: 40 },
};

/** Components (runes, moonstones, ...) are all priced alike. */
const COMPONENT: ItemPrice = { value: 250, base: 25 };

/** A building block of 3 alike components has a special base premium. */
const BLOCK_SIZE = 3;
const BLOCK_BASE = 60;

// ---------------------------------------------------------------------------
// Modifiers
// ---------------------------------------------------------------------------

const CURSED_SURCHARGE = 0.5; // +50 % per cursed item
const HIGH_ENCHANT_SURCHARGE = 0.3; // +30 % for enchantment level >= 5
const HIGH_ENCHANT_THRESHOLD = 5;
const LOYALTY_DISCOUNT = 0.2; // -20 % for customers with >= 2 years
const LOYALTY_THRESHOLD = 2;
const FIRST_INSURANCE_SURCHARGE = 0.1; // +10 % on a first insurance
const REPEAT_CONTRACT_DISCOUNT = 0.15; // -15 % on each contract after the first
const PROCESSING_FEE = 5; // G, added to every premium

const DEDUCTIBLE = 100; // G, per damage event
const CLAIM_ENCHANT_THRESHOLD = 8; // enchantment >= 8 reimbursed at 50 %
const HIGH_ENCHANT_REIMBURSE_RATE = 0.5;
const FULL_REIMBURSE_RATE = 1;
const PAYOUT_CAP_FACTOR = 2; // cap is twice the insurance sum

/** Guard against floating point noise when rounding. */
const EPSILON = 1e-9;

/** Round a premium up — in the MHPCO's favor. */
function roundUp(x: number): number {
  return Math.ceil(x - EPSILON);
}

/** Round a payout down — in the MHPCO's favor. */
function roundDown(x: number): number {
  return Math.max(0, Math.floor(x + EPSILON));
}

function priceOf(type: string): ItemPrice {
  return MAIN_ITEMS[type] ?? COMPONENT;
}

function isComponent(type: string): boolean {
  return MAIN_ITEMS[type] === undefined;
}

// ---------------------------------------------------------------------------
// Quoting
// ---------------------------------------------------------------------------

/** Effective base premium of a single item (components may be in a block). */
function itemBasePremium(item: ItemInput, inBlock: boolean): number {
  const { base } = priceOf(item.type);
  if (!inBlock) return base;
  // Block members share the block's special base premium of 60 G.
  return BLOCK_BASE / BLOCK_SIZE;
}

/** Risk surcharge factor contributed by a single item. */
function itemSurcharge(item: ItemInput): number {
  let factor = 0;
  if (item.cursed) factor += CURSED_SURCHARGE;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANT_THRESHOLD) {
    factor += HIGH_ENCHANT_SURCHARGE;
  }
  return factor;
}

/** Insurance sum of a list of items (in G). */
export function insuranceSum(items: ItemInput[]): number {
  return items.reduce((sum, item) => sum + priceOf(item.type).value, 0);
}

/**
 * Raw (unrounded, before contract-level modifiers) premium of the item list.
 * Works in exact fractions; rounding happens only at the very end.
 */
function rawItemPremium(items: ItemInput[]): number {
  // Group components by type so blocks of 3 alike can be priced specially.
  const componentCounts = new Map<string, number>();
  for (const item of items) {
    if (isComponent(item.type)) {
      componentCounts.set(item.type, (componentCounts.get(item.type) ?? 0) + 1);
    }
  }
  const blockMembers = new Map<string, number>();
  for (const [type, count] of componentCounts) {
    blockMembers.set(type, Math.floor(count / BLOCK_SIZE) * BLOCK_SIZE);
  }

  let total = 0;
  for (const item of items) {
    const seen = blockMembers.get(item.type) ?? 0;
    const inBlock = isComponent(item.type) && seen > 0;
    if (inBlock) blockMembers.set(item.type, seen - 1);

    const base = itemBasePremium(item, inBlock);
    total += base * (1 + itemSurcharge(item));
  }
  return total;
}

/** Quote the premium (in whole G) for the given contract. */
export function quote(
  items: ItemInput[],
  yearsWithMHPCO: number,
  isFirstInsurance: boolean,
): number {
  let premium = rawItemPremium(items);

  if (isFirstInsurance) {
    premium *= 1 + FIRST_INSURANCE_SURCHARGE;
  } else {
    // Every contract after the customer's first gets a discount.
    premium *= 1 - REPEAT_CONTRACT_DISCOUNT;
  }

  if (yearsWithMHPCO >= LOYALTY_THRESHOLD) {
    premium *= 1 - LOYALTY_DISCOUNT;
  }

  return roundUp(premium) + PROCESSING_FEE;
}

// ---------------------------------------------------------------------------
// Claiming
// ---------------------------------------------------------------------------

/** Reimbursement rate for damage to a given policy item. */
function reimburseRate(item: ItemInput | undefined): number {
  if (item && (item.enchantment ?? 0) >= CLAIM_ENCHANT_THRESHOLD) {
    return HIGH_ENCHANT_REIMBURSE_RATE;
  }
  return FULL_REIMBURSE_RATE; // dragon material and ordinary items are fully reimbursed
}

function isDragonMaterial(item: ItemInput | undefined): boolean {
  return item?.material?.toLowerCase().includes('dragon') ?? false;
}

/** Find the policy item a damage entry refers to (first of that type). */
function findPolicyItem(items: ItemInput[], itemType: string): ItemInput | undefined {
  return items.find((item) => item.type === itemType);
}

/**
 * Compute the payout for a single damage event.
 * Mutates `paid` (total paid out on the policy so far) and returns the result.
 */
export function claim(
  policyItems: ItemInput[],
  paid: { total: number },
  damages: DamageInput[],
): ClaimResult {
  const cap = insuranceSum(policyItems) * PAYOUT_CAP_FACTOR;
  const remainingCapBefore = Math.max(0, cap - paid.total);

  let reimbursable = 0;
  for (const damage of damages) {
    const item = findPolicyItem(policyItems, damage.itemType);
    // Dragon material is always fully reimbursed, regardless of enchantment.
    const rate = isDragonMaterial(item)
      ? FULL_REIMBURSE_RATE
      : reimburseRate(item);
    reimbursable += roundDown(damage.amount * rate);
  }

  // A 100 G deductible applies per damage event.
  let payout = Math.max(0, reimbursable - DEDUCTIBLE);
  // ...and the total payout per policy is capped at twice the insurance sum.
  payout = Math.min(payout, remainingCapBefore);

  paid.total += payout;
  return { payout, remainingCap: Math.max(0, cap - paid.total) };
}

// ---------------------------------------------------------------------------
// Scenario processing
// ---------------------------------------------------------------------------

/**
 * A policy created by a quote step. The total paid out is tracked per policy.
 */
interface Policy {
  items: ItemInput[];
  paid: { total: number };
}

/**
 * Process a full scenario: quote and claim steps, sequentially.
 * Later steps may refer to a policy created by an earlier quote step via its
 * zero-based step index.
 */
export function processScenario(scenario: Scenario): ScenarioResult {
  const yearsWithMHPCO = scenario.customer?.yearsWithMHPCO ?? 0;
  const policies = new Map<number, Policy>();
  let quoteCount = 0;
  const results: StepResult[] = [];

  for (const [index, step] of scenario.steps.entries()) {
    if (step.op === 'quote') {
      // A brand-new customer's first contract is their first insurance.
      const isFirstInsurance = yearsWithMHPCO <= 0 && quoteCount === 0;
      results.push({
        premium: quote(step.items, yearsWithMHPCO, isFirstInsurance),
      });
      policies.set(index, { items: step.items, paid: { total: 0 } });
      quoteCount += 1;
    } else {
      const policy = policies.get(step.policy);
      if (policy) {
        results.push(claim(policy.items, policy.paid, step.incident.damages));
      } else {
        results.push({ payout: 0, remainingCap: 0 });
      }
    }
  }

  return { results };
}
