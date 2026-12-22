export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Customer {
  yearsWithMHPCO: number;
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface Policy {
  items: Item[];
  insuranceSum: number;
  cap: number;
  paidOut: number;
}

interface PriceEntry {
  value: number;
  premium: number;
}

const MAIN_ITEMS: Record<string, PriceEntry> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
};

const COMPONENT: PriceEntry = { value: 250, premium: 25 };
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;

const CURSE_SURCHARGE = 0.5;
const ENCHANTMENT_SURCHARGE = 0.3;
const HIGH_ENCHANTMENT_FOR_PREMIUM = 5;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 0.2;
const FIRST_INSURANCE_SURCHARGE = 0.1;
const FOLLOW_UP_DISCOUNT = 0.15;
const PROCESSING_FEE = 5;

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const HIGH_ENCHANTMENT_FOR_CLAIM = 8;
const HIGH_ENCHANTMENT_RATE = 0.5;
const DRAGON_MATERIAL = 'dragon';

// Guards against floating point noise before rounding (e.g. 110.00000000001).
const EPSILON = 1e-9;
const roundUp = (x: number): number => Math.ceil(x - EPSILON);
const roundDown = (x: number): number => Math.floor(x + EPSILON);

const isMainItem = (item: Item): boolean => item.type in MAIN_ITEMS;

export function insuranceValue(item: Item): number {
  return isMainItem(item) ? MAIN_ITEMS[item.type].value : COMPONENT.value;
}

function riskFactor(item: Item): number {
  let factor = 1;
  if (item.cursed) factor += CURSE_SURCHARGE;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_FOR_PREMIUM) factor += ENCHANTMENT_SURCHARGE;
  return factor;
}

const componentKey = (item: Item): string =>
  JSON.stringify([item.type, item.material ?? null, item.enchantment ?? 0, item.cursed ?? false]);

function componentGroupPremium(count: number): number {
  const blocks = Math.floor(count / COMPONENT_BLOCK_SIZE);
  const singles = count % COMPONENT_BLOCK_SIZE;
  return blocks * COMPONENT_BLOCK_PREMIUM + singles * COMPONENT.premium;
}

export function itemsPremium(items: Item[]): number {
  let total = 0;
  const components = new Map<string, Item[]>();
  for (const item of items) {
    if (isMainItem(item)) {
      total += MAIN_ITEMS[item.type].premium * riskFactor(item);
    } else {
      const key = componentKey(item);
      components.set(key, [...(components.get(key) ?? []), item]);
    }
  }
  for (const group of components.values()) {
    total += componentGroupPremium(group.length) * riskFactor(group[0]);
  }
  return total;
}

export function quotePremium(items: Item[], customer: Customer, previousContracts: number): number {
  let premium = itemsPremium(items);
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) premium *= 1 - LOYALTY_DISCOUNT;
  if (previousContracts === 0 && customer.yearsWithMHPCO === 0) premium *= 1 + FIRST_INSURANCE_SURCHARGE;
  if (previousContracts > 0) premium *= 1 - FOLLOW_UP_DISCOUNT;
  return roundUp(premium + PROCESSING_FEE);
}

export function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, item) => sum + insuranceValue(item), 0);
  return { items, insuranceSum, cap: CAP_FACTOR * insuranceSum, paidOut: 0 };
}

function reimbursable(damage: Damage, policy: Policy): number {
  const item = policy.items.find((i) => i.type === damage.itemType);
  if (!item) return 0;
  const amount = Math.min(Math.max(damage.amount, 0), insuranceValue(item));
  if (item.material === DRAGON_MATERIAL) return amount;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_FOR_CLAIM) return amount * HIGH_ENCHANTMENT_RATE;
  return amount;
}

export function processClaim(policy: Policy, incident: Incident): { payout: number; remainingCap: number } {
  const gross = incident.damages.reduce((sum, d) => sum + reimbursable(d, policy), 0);
  const afterDeductible = Math.max(0, roundDown(gross) - DEDUCTIBLE);
  const remaining = policy.cap - policy.paidOut;
  const payout = Math.min(afterDeductible, remaining);
  policy.paidOut += payout;
  return { payout, remainingCap: policy.cap - policy.paidOut };
}

export type Step =
  | { op: 'quote'; items: Item[] }
  | { op: 'claim'; policy: number; incident: Incident };

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export type Result = { premium: number } | { payout: number; remainingCap: number };

export function runScenario(scenario: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  let contracts = 0;
  const results = scenario.steps.map((step, index): Result => {
    if (step.op === 'quote') {
      const premium = quotePremium(step.items, scenario.customer, contracts);
      contracts++;
      policies.set(index, createPolicy(step.items));
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Step ${index}: no policy created at step ${step.policy}`);
    return processClaim(policy, step.incident);
  });
  return { results };
}
