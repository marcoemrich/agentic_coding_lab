export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}
export interface Customer { yearsWithMHPCO: number }
export interface QuoteStep { op: 'quote'; items: Item[] }
export interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: { cause: string; damages: { itemType: string; amount: number }[] };
}
export interface Scenario { customer: Customer; steps: (QuoteStep | ClaimStep)[] }
export type Result = { premium: number } | { payout: number; remainingCap: number };
interface Policy { items: Item[]; remainingCap: number }

const PRICES: Record<string, number> = { sword: 100, amulet: 60, staff: 80, potion: 40 };
const COMPONENT_PREMIUM = 25;
const BUNDLE_PREMIUM = 60;
const BUNDLE_SIZE = 3;
const INSURANCE_MULTIPLIER = 10;
const CAP_MULTIPLIER = 2;
const DEDUCTIBLE = 100;
const PROCESSING_FEE = 5;
const LOYALTY_YEARS = 2;
const PREMIUM_ENCHANTMENT = 5;
const CLAIM_ENCHANTMENT = 8;
const ZERO = 0n;
const ONE = 1n;
const PERCENT = 100n;
const CURSED_RATE = 150n;
const ENCHANTED_RATE = 130n;
const LOYALTY_RATE = 80n;
const INITIAL_RATE = 110n;
const REPEAT_RATE = 85n;
const RISK_DENOMINATOR = PERCENT * PERCENT;
const PREMIUM_DENOMINATOR = RISK_DENOMINATOR * PERCENT * PERCENT;

function basePremium(item: Item): number {
  return Object.hasOwn(PRICES, item.type) ? PRICES[item.type] : COMPONENT_PREMIUM;
}

function riskRate(item: Item): bigint {
  const curse = item.cursed ? CURSED_RATE : PERCENT;
  const enchantment = (item.enchantment ?? 0) >= PREMIUM_ENCHANTMENT ? ENCHANTED_RATE : PERCENT;
  return curse * enchantment;
}

function pricedItems(items: Item[]): bigint {
  let total = ZERO;
  const components = new Map<string, Item[]>();
  for (const item of items) {
    if (Object.hasOwn(PRICES, item.type)) {
      total += BigInt(basePremium(item)) * riskRate(item);
    } else {
      const group = components.get(item.type) ?? [];
      group.push(item);
      components.set(item.type, group);
    }
  }
  for (const group of components.values()) {
    const bundledCount = Math.floor(group.length / BUNDLE_SIZE) * BUNDLE_SIZE;
    total += group.reduce((sum, item, index) => {
      const price = index < bundledCount ? BUNDLE_PREMIUM / BUNDLE_SIZE : COMPONENT_PREMIUM;
      return sum + BigInt(price) * riskRate(item);
    }, ZERO);
  }
  return total;
}

function quote(items: Item[], customer: Customer, contractCount: number): number {
  const loyalty = customer.yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_RATE : PERCENT;
  const contractRate = contractCount === 0 ? INITIAL_RATE : REPEAT_RATE;
  const numerator = pricedItems(items) * loyalty * contractRate;
  return Number((numerator + PREMIUM_DENOMINATOR - ONE) / PREMIUM_DENOMINATOR) + PROCESSING_FEE;
}

function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, item) => sum + basePremium(item) * INSURANCE_MULTIPLIER, 0);
  return { items: items.map(item => ({ ...item })), remainingCap: insuranceSum * CAP_MULTIPLIER };
}

function claim(policy: Policy, incident: ClaimStep['incident']): Result {
  const reimbursable = incident.damages.reduce((sum, damage) => {
    const item = policy.items.find(candidate => candidate.type === damage.itemType);
    if (!item) return sum;
    const half = item.material !== 'dragon' && (item.enchantment ?? 0) >= CLAIM_ENCHANTMENT;
    return sum + Math.max(0, damage.amount) / (half ? CAP_MULTIPLIER : 1);
  }, 0);
  const payout = Math.min(policy.remainingCap, Math.max(0, Math.floor(reimbursable - DEDUCTIBLE)));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function processScenario(scenario: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index): Result => {
    if (step.op === 'quote') {
      const premium = quote(step.items, scenario.customer, policies.size);
      policies.set(index, createPolicy(step.items));
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`No policy created by step ${step.policy}`);
    return claim(policy, step.incident);
  });
  return { results };
}
