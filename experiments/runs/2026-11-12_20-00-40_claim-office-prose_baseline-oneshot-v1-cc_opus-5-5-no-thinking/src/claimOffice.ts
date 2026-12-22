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

export interface Incident {
  cause: string;
  damages: Damage[];
}

export type Step =
  | { op: 'quote'; items: Item[] }
  | { op: 'claim'; policy: number; incident: Incident };

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export type Result = { premium: number } | { payout: number; remainingCap: number };

interface PriceEntry {
  insuredValue: number;
  basePremium: number;
}

const MAIN_ITEMS: Record<string, PriceEntry> = {
  sword: { insuredValue: 1000, basePremium: 100 },
  amulet: { insuredValue: 600, basePremium: 60 },
  staff: { insuredValue: 800, basePremium: 80 },
  potion: { insuredValue: 400, basePremium: 40 },
};

const COMPONENT: PriceEntry = { insuredValue: 250, basePremium: 25 };
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;

const CURSED_SURCHARGE = 1.5;
const HIGH_ENCHANTMENT_SURCHARGE = 1.3;
const HIGH_ENCHANTMENT_PREMIUM_LEVEL = 5;
const LOYALTY_YEARS = 2;
const LOYALTY_FACTOR = 0.8;
const FIRST_INSURANCE_FACTOR = 1.1;
const FOLLOW_UP_CONTRACT_FACTOR = 0.85;
const PROCESSING_FEE = 5;

const DEDUCTIBLE = 100;
const CAP_MULTIPLIER = 2;
const HIGH_ENCHANTMENT_CLAIM_LEVEL = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;
const DRAGON_MATERIAL = 'dragon';

// Guards against floating point noise like 110.00000000000001 before rounding.
const EPSILON = 1e-9;
const roundUp = (value: number): number => Math.ceil(value - EPSILON);
const roundDown = (value: number): number => Math.floor(value + EPSILON);

function isComponent(item: Item): boolean {
  return !(item.type in MAIN_ITEMS);
}

function priceOf(item: Item): PriceEntry {
  return MAIN_ITEMS[item.type] ?? COMPONENT;
}

function riskFactor(item: Item): number {
  let factor = 1;
  if (item.cursed) factor *= CURSED_SURCHARGE;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_PREMIUM_LEVEL) factor *= HIGH_ENCHANTMENT_SURCHARGE;
  return factor;
}

function alikeKey(item: Item): string {
  return JSON.stringify([item.type, item.material ?? null, item.enchantment ?? 0, item.cursed ?? false]);
}

function riskAdjustedBasePremium(items: Item[]): number {
  let total = 0;
  const componentGroups = new Map<string, Item[]>();

  for (const item of items) {
    if (isComponent(item)) {
      const key = alikeKey(item);
      componentGroups.set(key, [...(componentGroups.get(key) ?? []), item]);
    } else {
      total += priceOf(item).basePremium * riskFactor(item);
    }
  }

  for (const group of componentGroups.values()) {
    const blocks = Math.floor(group.length / COMPONENT_BLOCK_SIZE);
    const singles = group.length % COMPONENT_BLOCK_SIZE;
    const base = blocks * COMPONENT_BLOCK_PREMIUM + singles * COMPONENT.basePremium;
    total += base * riskFactor(group[0]);
  }

  return total;
}

export function quotePremium(items: Item[], customer: Customer, contractNumber: number): number {
  let premium = riskAdjustedBasePremium(items);
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) premium *= LOYALTY_FACTOR;
  premium *= contractNumber === 0 ? FIRST_INSURANCE_FACTOR : FOLLOW_UP_CONTRACT_FACTOR;
  return roundUp(premium + PROCESSING_FEE);
}

export function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + priceOf(item).insuredValue, 0);
}

export class Policy {
  private remaining: number;

  constructor(private readonly items: Item[]) {
    this.remaining = CAP_MULTIPLIER * insuranceSum(items);
  }

  get remainingCap(): number {
    return this.remaining;
  }

  claim(incident: Incident): number {
    const reimbursable = incident.damages.reduce((sum, damage) => sum + this.reimbursableAmount(damage), 0);
    const afterDeductible = Math.max(0, roundDown(reimbursable) - DEDUCTIBLE);
    const payout = Math.min(afterDeductible, this.remaining);
    this.remaining -= payout;
    return payout;
  }

  private reimbursableAmount(damage: Damage): number {
    const item = this.items.find((candidate) => candidate.type === damage.itemType);
    if (!item) return 0;
    if (item.material?.toLowerCase().includes(DRAGON_MATERIAL)) return damage.amount;
    if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAIM_LEVEL) {
      return damage.amount * HIGH_ENCHANTMENT_REIMBURSEMENT;
    }
    return damage.amount;
  }
}

export function runScenario(scenario: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  let contractCount = 0;

  const results = scenario.steps.map((step, index): Result => {
    if (step.op === 'quote') {
      const premium = quotePremium(step.items, scenario.customer, contractCount);
      contractCount += 1;
      policies.set(index, new Policy(step.items));
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Step ${index}: no policy created at step ${step.policy}`);
    const payout = policy.claim(step.incident);
    return { payout, remainingCap: policy.remainingCap };
  });

  return { results };
}
