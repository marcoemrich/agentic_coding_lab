/**
 * MHPCO — Most Honorable Privileged Claims Office for Magical Risks
 * and Cursed Items. Domain logic for quoting premiums and processing
 * damage claims.
 *
 * All percentage adjustments are computed against the (base) amounts
 * and summed before rounding; amounts are rounded to whole G in the
 * MHPCO's favor (premiums up, payouts down).
 */

export interface Customer {
  yearsWithMHPCO: number;
}

export interface ItemInput {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface DamageInput {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: DamageInput[];
}

export interface QuoteStep {
  op: "quote";
  items: ItemInput[];
}

export interface ClaimStep {
  op: "claim";
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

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

export type StepResult = QuoteResult | ClaimResult;

/** MHPCO price list for main items: insurance value / base premium. */
export const PRICE_LIST: Record<string, { value: number; premium: number }> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
};

/** Components (e.g. runes and moonstones) share a single price entry. */
export const COMPONENT_VALUE = 250;
export const COMPONENT_PREMIUM = 25;
/**
 * A building block of exactly 3 alike components is offered at a
 * special base premium of 60 G.
 */
export const COMPONENT_BLOCK_SIZE = 3;
export const COMPONENT_BLOCK_PREMIUM = 60;

export const PROCESSING_FEE = 5;
export const DEDUCTIBLE = 100;
export const CAP_FACTOR = 2;

const CURSED_SURCHARGE = 0.5;
const PREMIUM_ENCHANTMENT_SURCHARGE = 0.3;
const PREMIUM_ENCHANTMENT_LEVEL = 5;
const CLAIM_ENCHANTMENT_LEVEL = 8;
const LOYALTY_DISCOUNT = 0.2;
const LOYALTY_YEARS = 2;
const INITIAL_ASSESSMENT_SURCHARGE = 0.1;
const FOLLOW_UP_CONTRACT_DISCOUNT = 0.15;
const FIRST_CONTRACT_NUMBER = 1;
const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;

export function isMainItem(type: string): boolean {
  return type in PRICE_LIST;
}

export function isComponent(type: string): boolean {
  return !isMainItem(type);
}

export function itemValue(type: string): number {
  return isMainItem(type) ? PRICE_LIST[type].value : COMPONENT_VALUE;
}

/**
 * Base premium of a single item. A group of exactly three alike
 * components is priced as one building block at 60 G (20 G each);
 * any other number of components is priced at 25 G each.
 */
function basePremiums(items: ItemInput[]): number[] {
  const componentCounts: Record<string, number> = {};
  for (const item of items) {
    if (isComponent(item.type)) {
      componentCounts[item.type] = (componentCounts[item.type] ?? 0) + 1;
    }
  }
  return items.map((item) => {
    if (isMainItem(item.type)) return PRICE_LIST[item.type].premium;
    return componentCounts[item.type] === COMPONENT_BLOCK_SIZE
      ? COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE
      : COMPONENT_PREMIUM;
  });
}

/**
 * Quote the premium for a list of items.
 *
 * `contractNumber` is the 1-based number of the contract for this
 * customer (the first quote in a scenario is the customer's first
 * insurance).
 */
export function quotePremium(
  customer: Customer,
  items: ItemInput[],
  contractNumber: number,
): number {
  const bases = basePremiums(items);
  const base = bases.reduce((sum, b) => sum + b, 0);

  // Item risk surcharges, each against the item's base premium.
  let surcharges = 0;
  items.forEach((item, i) => {
    if (item.cursed) surcharges += CURSED_SURCHARGE * bases[i];
    if ((item.enchantment ?? 0) >= PREMIUM_ENCHANTMENT_LEVEL) {
      surcharges += PREMIUM_ENCHANTMENT_SURCHARGE * bases[i];
    }
  });

  // Customer adjustments, each against the total base premium.
  let adjustments = INITIAL_ASSESSMENT_SURCHARGE * base;
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) {
    adjustments -= LOYALTY_DISCOUNT * base;
  }
  if (contractNumber > FIRST_CONTRACT_NUMBER) {
    adjustments -= FOLLOW_UP_CONTRACT_DISCOUNT * base;
  }

  // Round to whole G in the MHPCO's favor (up), then add the fee.
  return Math.ceil(base + surcharges + adjustments) + PROCESSING_FEE;
}

export interface Policy {
  items: ItemInput[];
  insuranceSum: number;
  remainingCap: number;
}

export function createPolicy(items: ItemInput[]): Policy {
  const insuranceSum = items.reduce((sum, item) => sum + itemValue(item.type), 0);
  return {
    items: [...items],
    insuranceSum,
    remainingCap: CAP_FACTOR * insuranceSum,
  };
}

function isDragonMaterial(material: string | undefined): boolean {
  return typeof material === "string" && material.toLowerCase().includes("dragon");
}

/**
 * Reimbursement rate for a damaged item. High enchantment (>= 8) is
 * reimbursed at 50 % — also when the item is made of dragon material;
 * dragon material alone is reimbursed fully.
 */
function reimbursementRate(item: ItemInput): number {
  if ((item.enchantment ?? 0) >= CLAIM_ENCHANTMENT_LEVEL) return HIGH_ENCHANTMENT_REIMBURSEMENT;
  if (isDragonMaterial(item.material)) return 1;
  return 1;
}

/**
 * Process a claim against a policy. A deductible of 100 G applies per
 * damaged item. Mutates the policy's remaining cap and returns the
 * payout and the cap left afterwards.
 */
export function processClaim(policy: Policy, incident: Incident): ClaimResult {
  const claimed = new Set<number>();
  let total = 0;
  for (const damage of incident.damages) {
    const index = policy.items.findIndex(
      (item, i) => !claimed.has(i) && item.type === damage.itemType,
    );
    if (index < 0) continue; // damage to an item not covered by this policy
    claimed.add(index);
    const reimbursed = damage.amount * reimbursementRate(policy.items[index]);
    // Deductible per damaged item; round down in the MHPCO's favor.
    total += Math.max(0, Math.floor(reimbursed - DEDUCTIBLE));
  }

  const payout = Math.min(total, policy.remainingCap);
  policy.remainingCap -= payout;

  return { payout, remainingCap: policy.remainingCap };
}

export function runScenario(scenario: Scenario): StepResult[] {
  const policies = new Map<number, Policy>();
  const results: StepResult[] = [];
  let contractNumber = 0;

  scenario.steps.forEach((step, index) => {
    if (step.op === "quote") {
      contractNumber += 1;
      policies.set(index, createPolicy(step.items));
      results.push({
        premium: quotePremium(scenario.customer, step.items, contractNumber),
      });
    } else if (step.op === "claim") {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(`claim refers to unknown policy at step ${step.policy}`);
      }
      results.push(processClaim(policy, step.incident));
    } else {
      throw new Error(`unknown op: ${(step as { op: string }).op}`);
    }
  });

  return results;
}
