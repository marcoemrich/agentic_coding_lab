export interface Customer {
  yearsWithMHPCO: number;
}

export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface QuoteStep {
  op: 'quote';
  items: Item[];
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

export type Result = { premium: number } | { payout: number; remainingCap: number };

const MAIN_ITEMS: Record<string, { value: number; premium: number }> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
};

const COMPONENT_VALUE = 250;
const COMPONENT_PREMIUM = 25;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;

const CURSED_SURCHARGE = 1.5;
const HIGH_ENCHANTMENT_SURCHARGE = 1.3;
const HIGH_ENCHANTMENT_LEVEL = 5;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 0.8;
const INITIAL_ASSESSMENT_SURCHARGE = 1.1;
const FOLLOW_UP_DISCOUNT = 0.85;
const PROCESSING_FEE = 5;

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;

const EPSILON = 1e-9;

// Rounding in the MHPCO's favor: premiums up, payouts down.
const roundUp = (x: number): number => Math.ceil(x - EPSILON);
const roundDown = (x: number): number => Math.floor(x + EPSILON);

const isMainItem = (item: Item): boolean => item.type in MAIN_ITEMS;

export function insuredValue(item: Item): number {
  return MAIN_ITEMS[item.type]?.value ?? COMPONENT_VALUE;
}

function itemSurchargeFactor(item: Item): number {
  let factor = 1;
  if (item.cursed) factor *= CURSED_SURCHARGE;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) factor *= HIGH_ENCHANTMENT_SURCHARGE;
  return factor;
}

function componentKey(item: Item): string {
  return JSON.stringify([item.type, item.material ?? null, item.enchantment ?? 0, item.cursed ?? false]);
}

export function basePremium(items: Item[]): number {
  let total = 0;
  const componentGroups = new Map<string, Item[]>();
  for (const item of items) {
    if (isMainItem(item)) {
      total += MAIN_ITEMS[item.type].premium * itemSurchargeFactor(item);
    } else {
      const key = componentKey(item);
      componentGroups.set(key, [...(componentGroups.get(key) ?? []), item]);
    }
  }
  for (const group of componentGroups.values()) {
    const blocks = Math.floor(group.length / COMPONENT_BLOCK_SIZE);
    const singles = group.length % COMPONENT_BLOCK_SIZE;
    const groupPremium = blocks * COMPONENT_BLOCK_PREMIUM + singles * COMPONENT_PREMIUM;
    total += groupPremium * itemSurchargeFactor(group[0]);
  }
  return total;
}

export function quotePremium(items: Item[], customer: Customer, previousContracts: number): number {
  let premium = basePremium(items);
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) premium *= LOYALTY_DISCOUNT;
  if (previousContracts === 0 && customer.yearsWithMHPCO === 0) premium *= INITIAL_ASSESSMENT_SURCHARGE;
  if (previousContracts > 0) premium *= FOLLOW_UP_DISCOUNT;
  return roundUp(premium + PROCESSING_FEE);
}

export class Policy {
  private remaining: number;

  constructor(private readonly items: Item[]) {
    this.remaining = CAP_FACTOR * items.reduce((sum, item) => sum + insuredValue(item), 0);
  }

  get remainingCap(): number {
    return this.remaining;
  }

  claim(damages: Damage[]): number {
    const reimbursable = damages.reduce((sum, damage) => sum + this.reimbursement(damage), 0);
    const payout = Math.min(this.remaining, Math.max(0, roundDown(reimbursable - DEDUCTIBLE)));
    this.remaining -= payout;
    return payout;
  }

  private reimbursement(damage: Damage): number {
    const item = this.items.find((candidate) => candidate.type === damage.itemType);
    if (!item) return 0;
    if (item.material?.toLowerCase().includes('dragon')) return damage.amount;
    if ((item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL) return damage.amount * REDUCED_REIMBURSEMENT_RATE;
    return damage.amount;
  }
}

export function runScenario(scenario: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  let contracts = 0;
  const results = scenario.steps.map((step, index): Result => {
    if (step.op === 'quote') {
      const premium = quotePremium(step.items, scenario.customer, contracts);
      contracts += 1;
      policies.set(index, new Policy(step.items));
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Step ${index}: no policy created at step ${step.policy}`);
    const payout = policy.claim(step.incident.damages);
    return { payout, remainingCap: policy.remainingCap };
  });
  return { results };
}
