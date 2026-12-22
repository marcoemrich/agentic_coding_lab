export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}
export interface Incident {
  cause: string;
  damages: { itemType: string; amount: number }[];
}
export type Step = { op: 'quote'; items: Item[] } |
  { op: 'claim'; policy: number; incident: Incident };
export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Step[];
}
export type Result = { premium: number } | { payout: number; remainingCap: number };
interface Policy { items: Item[]; remainingCap: number }

const PRICES: Record<string, number> = { sword: 100, amulet: 60, staff: 80, potion: 40 };
const COMPONENT_PREMIUM = 25;
const COMPONENT_VALUE = 250;
const BUNDLE_SIZE = 3;
const BUNDLE_PREMIUM = 60;
const VALUE_MULTIPLIER = 10;
const CAP_MULTIPLIER = 2;
const CURSE_FACTOR = 1.5;
const ENCHANTMENT_FACTOR = 1.3;
const RISK_ENCHANTMENT = 5;
const LOYAL_YEARS = 2;
const LOYALTY_FACTOR = 0.8;
const INITIAL_FACTOR = 1.1;
const REPEAT_FACTOR = 0.85;
const PROCESSING_FEE = 5;
const ROUNDING_EPSILON = 1e-9;
const DEDUCTIBLE = 100;
const CLAIM_ENCHANTMENT = 8;
const ENCHANTED_REIMBURSEMENT = 0.5;

function isComponent(item: Item): boolean {
  return item.type === 'rune' || item.type === 'moonstone';
}
function basePremium(item: Item): number {
  const price = isComponent(item) ? COMPONENT_PREMIUM : PRICES[item.type];
  if (price === undefined) throw new Error(`Unknown item type: ${item.type}`);
  return price;
}
function insuranceValue(item: Item): number {
  return isComponent(item) ? COMPONENT_VALUE : basePremium(item) * VALUE_MULTIPLIER;
}
function riskFactor(item: Item): number {
  return (item.cursed ? CURSE_FACTOR : 1) *
    ((item.enchantment ?? 0) >= RISK_ENCHANTMENT ? ENCHANTMENT_FACTOR : 1);
}
function itemGroups(items: Item[]): Item[][] {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    const key = JSON.stringify([item.type, item.material ?? '', item.enchantment ?? 0, item.cursed ?? false]);
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }
  return [...groups.values()];
}
function groupPremium(group: Item[]): number {
  const item = group[0];
  const count = group.length;
  const base = isComponent(item)
    ? Math.floor(count / BUNDLE_SIZE) * BUNDLE_PREMIUM + (count % BUNDLE_SIZE) * COMPONENT_PREMIUM
    : count * basePremium(item);
  return base * riskFactor(item);
}
export function quotePremium(items: Item[], years: number, contracts: number): number {
  const subtotal = itemGroups(items).reduce((sum, group) => sum + groupPremium(group), 0);
  const loyalty = years >= LOYAL_YEARS ? LOYALTY_FACTOR : 1;
  const contract = contracts === 0 ? INITIAL_FACTOR : REPEAT_FACTOR;
  // Round only the final amount. The epsilon removes floating-point noise at integers.
  return Math.ceil(subtotal * loyalty * contract + PROCESSING_FEE - ROUNDING_EPSILON);
}
function reimbursableDamage(policy: Policy, incident: Incident): number {
  return incident.damages.reduce((sum, damage) => {
    const item = policy.items.find(candidate => candidate.type === damage.itemType);
    if (!item) return sum;
    const reduced = item.material !== 'dragon' && (item.enchantment ?? 0) >= CLAIM_ENCHANTMENT;
    return sum + Math.max(0, damage.amount) * (reduced ? ENCHANTED_REIMBURSEMENT : 1);
  }, 0);
}
function processClaim(policy: Policy, incident: Incident): Result {
  const covered = Math.max(0, Math.floor(reimbursableDamage(policy, incident) - DEDUCTIBLE));
  const payout = Math.min(covered, policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
export function runScenario(scenario: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  let contracts = 0;
  const results = scenario.steps.map((step, index): Result => {
    if (step.op === 'claim') {
      const policy = policies.get(step.policy);
      if (!policy) throw new Error(`No policy at step ${step.policy}`);
      return processClaim(policy, step.incident);
    }
    const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, contracts);
    const sum = step.items.reduce((total, item) => total + insuranceValue(item), 0);
    policies.set(index, { items: step.items, remainingCap: CAP_MULTIPLIER * sum });
    contracts++;
    return { premium };
  });
  return { results };
}
