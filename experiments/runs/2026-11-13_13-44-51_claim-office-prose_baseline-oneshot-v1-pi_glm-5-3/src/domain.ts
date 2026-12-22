/**
 * MHPCO Claim Office domain logic.
 *
 * Rules (from the MHPCO price list and policy terms):
 *  - Main items: sword 1000 G / 100 G, amulet 600/60, staff 800/80, potion 400/40.
 *  - Components (runes, moonstones, ...): 250 G value / 25 G base premium each;
 *    a building block of 3 alike components has a special base premium of 60 G.
 *  - Cursed items: +50% risk surcharge (on the item's premium).
 *  - Enchantment level >= 5: +30% risk surcharge (on the item's premium).
 *  - Customers with >= 2 years at MHPCO: 20% loyalty discount.
 *  - A first insurance: +10% initial assessment surcharge.
 *  - Each contract after the customer's first: 15% discount.
 *  - 5 G processing fee added to every premium.
 *  - Amounts are rounded to whole G in the MHPCO's favor
 *    (premiums up, payouts down).
 *
 * Claims:
 *  - 100 G deductible per damage event.
 *  - Total payout per policy capped at twice the insurance sum.
 *  - Damage to items with enchantment level >= 8 is reimbursed at 50%.
 *  - Damage to items made of dragon material is fully reimbursed.
 */

export interface Customer {
  yearsWithMHPCO: number;
}

export interface QuoteItem {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface QuoteStep {
  op: 'quote';
  items: QuoteItem[];
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: { cause: string; damages: Damage[] };
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export type StepResult = { premium: number } | { payout: number; remainingCap: number };

export interface ScenarioResult {
  results: StepResult[];
}

const MAIN_ITEMS: Record<string, { value: number; base: number }> = {
  sword: { value: 1000, base: 100 },
  amulet: { value: 600, base: 60 },
  staff: { value: 800, base: 80 },
  potion: { value: 400, base: 40 },
};

const COMPONENT_VALUE = 250;
const COMPONENT_BASE_PREMIUM = 25;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;

const CURSED_SURCHARGE = 0.5;
const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
const HIGH_ENCHANTMENT_LEVEL = 5;

const LOYALTY_MIN_YEARS = 2;
const LOYALTY_DISCOUNT = 0.2;
const FIRST_INSURANCE_SURCHARGE = 0.1;
const REPEAT_CONTRACT_DISCOUNT = 0.15;
const PROCESSING_FEE = 5;

const CLAIM_DEDUCTIBLE = 100;
const CLAIM_ENCHANTMENT_LEVEL = 8;
const CLAIM_ENCHANTMENT_RATE = 0.5;

/** FP tolerance so that e.g. 100 * 0.8 * 1.1 does not ceil to 89. */
const EPS = 1e-9;

const ceilInFavor = (x: number): number => Math.ceil(x - EPS);
const floorInFavor = (x: number): number => Math.floor(x + EPS);

function isComponent(type: string): boolean {
  return !(type in MAIN_ITEMS);
}

function itemValue(item: QuoteItem): number {
  return isComponent(item.type) ? COMPONENT_VALUE : MAIN_ITEMS[item.type].value;
}

function isDragonMaterial(item: QuoteItem): boolean {
  return (item.material ?? '').toLowerCase().includes('dragon');
}

/** Base premium of a single item, taking component building blocks into account. */
function itemBasePremiums(items: QuoteItem[]): Map<QuoteItem, number> {
  const bases = new Map<QuoteItem, number>();
  const componentCounts = new Map<string, number>();
  for (const item of items) {
    if (isComponent(item.type)) {
      componentCounts.set(item.type, (componentCounts.get(item.type) ?? 0) + 1);
    }
  }
  const assigned = new Map<string, number>();
  for (const item of items) {
    if (!isComponent(item.type)) {
      bases.set(item, MAIN_ITEMS[item.type].base);
      continue;
    }
    const count = componentCounts.get(item.type)!;
    const blockSlots = Math.floor(count / COMPONENT_BLOCK_SIZE) * COMPONENT_BLOCK_SIZE;
    const seen = (assigned.get(item.type) ?? 0) + 1;
    assigned.set(item.type, seen);
    // Items inside a full building block cost 60/3 = 20 G, leftovers 25 G.
    bases.set(item, seen <= blockSlots ? COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE : COMPONENT_BASE_PREMIUM);
  }
  return bases;
}

function premiumForQuote(items: QuoteItem[], yearsWithMHPCO: number, isFirstContract: boolean): number {
  const bases = itemBasePremiums(items);
  let subtotal = 0;
  for (const item of items) {
    const base = bases.get(item) ?? 0;
    let multiplier = 1;
    if (item.cursed) multiplier += CURSED_SURCHARGE;
    if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) multiplier += HIGH_ENCHANTMENT_SURCHARGE;
    subtotal += base * multiplier;
  }
  if (yearsWithMHPCO >= LOYALTY_MIN_YEARS) {
    subtotal *= 1 - LOYALTY_DISCOUNT;
  }
  if (isFirstContract) {
    subtotal *= 1 + FIRST_INSURANCE_SURCHARGE;
  } else {
    subtotal *= 1 - REPEAT_CONTRACT_DISCOUNT;
  }
  return ceilInFavor(subtotal) + PROCESSING_FEE;
}

/** Reimbursement rate for a damaged item type, based on the insured items. */
function reimbursementRate(items: QuoteItem[], itemType: string): number {
  const matching = items.filter((i) => i.type === itemType);
  if (matching.length === 0) return 1;
  if (matching.some(isDragonMaterial)) return 1;
  if (matching.some((i) => (i.enchantment ?? 0) >= CLAIM_ENCHANTMENT_LEVEL)) {
    return CLAIM_ENCHANTMENT_RATE;
  }
  return 1;
}

function payoutForClaim(
  items: QuoteItem[],
  damages: Damage[],
  remainingCap: number,
): { payout: number; remainingCap: number } {
  let gross = 0;
  for (const damage of damages) {
    gross += damage.amount * reimbursementRate(items, damage.itemType);
  }
  const afterDeductible = Math.max(0, floorInFavor(gross) - CLAIM_DEDUCTIBLE);
  const payout = Math.min(afterDeductible, Math.max(0, remainingCap));
  return { payout, remainingCap: remainingCap - payout };
}

export function processScenario(scenario: Scenario): ScenarioResult {
  const years = scenario.customer?.yearsWithMHPCO ?? 0;
  // Policies created by quote steps, keyed by their step index.
  const policies = new Map<number, { items: QuoteItem[]; insuranceSum: number; remainingCap: number }>();
  let quoteCount = 0;

  const results: StepResult[] = [];

  for (let i = 0; i < scenario.steps.length; i++) {
    const step = scenario.steps[i];
    if (step.op === 'quote') {
      const items = step.items ?? [];
      const premium = premiumForQuote(items, years, quoteCount === 0);
      quoteCount++;
      const insuranceSum = items.reduce((sum, item) => sum + itemValue(item), 0);
      policies.set(i, { items, insuranceSum, remainingCap: 2 * insuranceSum });
      results.push({ premium });
    } else {
      const policy = policies.get(step.policy);
      if (!policy) {
        results.push({ payout: 0, remainingCap: 0 });
        continue;
      }
      const { payout, remainingCap } = payoutForClaim(
        policy.items,
        step.incident?.damages ?? [],
        policy.remainingCap,
      );
      policy.remainingCap = remainingCap;
      results.push({ payout, remainingCap });
    }
  }

  return { results };
}
