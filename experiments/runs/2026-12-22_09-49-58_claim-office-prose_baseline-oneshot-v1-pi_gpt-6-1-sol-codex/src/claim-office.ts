export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Customer { yearsWithMHPCO: number }
export interface QuoteStep { op: 'quote'; items: Item[] }
export interface Damage { itemType: string; amount: number }
export interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: { cause: string; damages: Damage[] };
}
export interface Scenario { customer: Customer; steps: (QuoteStep | ClaimStep)[] }
export type Result = { premium: number } | { payout: number; remainingCap: number };
interface Policy { items: Item[]; remainingCap: number }

const PRICES: Record<string, number> = { sword: 100, amulet: 60, staff: 80, potion: 40 };
const COMPONENT_PREMIUM = 25;
const COMPONENT_TRIPLE_PREMIUM = 60;
const COMPONENT_VALUE = 250;
const VALUE_MULTIPLIER = 10;
const CAP_MULTIPLIER = 2;
const DEDUCTIBLE = 100;
const HIGH_ENCHANTMENT = 5;
const CLAIM_ENCHANTMENT = 8;
const LOYAL_YEARS = 2;
const CURSED_RISK = 0.5;
const ENCHANTED_RISK = 0.3;
const LOYALTY_FACTOR = 0.8;
const FIRST_FACTOR = 1.1;
const REPEAT_FACTOR = 0.85;
const PROCESSING_FEE = 5;
const HALF = 0.5;
const TRIPLE = 3;
const ROUNDING_PRECISION = 8;

function basePrice(item: Item): number | undefined {
  return Object.hasOwn(PRICES, item.type) ? PRICES[item.type] : undefined;
}

function risk(item: Item): number {
  return 1 + (item.cursed ? CURSED_RISK : 0)
    + ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT ? ENCHANTED_RISK : 0);
}

function itemPremium(items: Item[]): number {
  let total = 0;
  const components = new Map<string, { item: Item; count: number }>();
  for (const item of items) {
    const price = basePrice(item);
    if (price !== undefined) {
      total += price * risk(item);
    } else {
      const key = JSON.stringify([item.type, item.material ?? '', item.enchantment ?? 0, item.cursed ?? false]);
      const group = components.get(key) ?? { item, count: 0 };
      group.count++;
      components.set(key, group);
    }
  }
  for (const { item, count } of components.values()) {
    const base = Math.floor(count / TRIPLE) * COMPONENT_TRIPLE_PREMIUM
      + (count % TRIPLE) * COMPONENT_PREMIUM;
    total += base * risk(item);
  }
  return total;
}

// Round once at settlement, ignoring only floating-point representation noise.
function roundPremium(amount: number): number {
  return Math.ceil(Number(amount.toFixed(ROUNDING_PRECISION)));
}

export function quote(items: Item[], customer: Customer, contractIndex = 0): number {
  const loyalty = customer.yearsWithMHPCO >= LOYAL_YEARS ? LOYALTY_FACTOR : 1;
  const contract = contractIndex === 0 ? FIRST_FACTOR : REPEAT_FACTOR;
  return roundPremium(itemPremium(items) * loyalty * contract + PROCESSING_FEE);
}

function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => {
    const price = basePrice(item);
    return sum + (price === undefined ? COMPONENT_VALUE : price * VALUE_MULTIPLIER);
  }, 0);
}

function coveredDamage(damage: Damage, items: Item[]): number {
  const item = items.find(candidate => candidate.type === damage.itemType);
  if (!item) return 0;
  const reduced = item.material !== 'dragon' && (item.enchantment ?? 0) >= CLAIM_ENCHANTMENT;
  return Math.max(0, damage.amount) * (reduced ? HALF : 1);
}

function claim(policy: Policy, step: ClaimStep): Result {
  const damage = step.incident.damages.reduce(
    (sum, entry) => sum + coveredDamage(entry, policy.items), 0,
  );
  const payout = Math.min(policy.remainingCap, Math.max(0, Math.floor(damage - DEDUCTIBLE)));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function runScenario(scenario: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  let contracts = 0;
  const results = scenario.steps.map((step, index): Result => {
    if (step.op === 'quote') {
      const premium = quote(step.items, scenario.customer, contracts++);
      policies.set(index, { items: step.items, remainingCap: insuranceSum(step.items) * CAP_MULTIPLIER });
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`No policy created by step ${step.policy}`);
    return claim(policy, step);
  });
  return { results };
}
