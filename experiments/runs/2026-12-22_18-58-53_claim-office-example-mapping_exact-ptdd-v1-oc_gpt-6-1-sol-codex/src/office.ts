export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Policy {
  items: Item[];
  remainingCap: number;
}

export interface Damage {
  itemType: string;
  amount: number;
}

export type Step = { op: 'quote'; items: Item[] }
  | { op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] } };
export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Step[];
}
type Result = { premium: number } | { payout: number; remainingCap: number };

function quotedPolicy(policies: Map<number, Policy>, stepIndex: number): Policy {
  const policy = policies.get(stepIndex);
  if (!policy) throw new Error('Claim must reference an earlier quote step');
  return policy;
}

export function processScenario(scenario: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  let contracts = 0;
  const results = scenario.steps.map((step, index): Result => {
    if (step.op === 'quote') {
      const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, contracts);
      policies.set(index, createPolicy(step.items));
      contracts += 1;
      return { premium };
    }
    return claim(quotedPolicy(policies, step.policy), step.incident.damages);
  });
  return { results };
}

const INSURANCE_VALUES: Record<string, number> = {
  sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250,
};
const CAP_MULTIPLIER = 2;
const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;

export function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((total, item) => total + INSURANCE_VALUES[item.type], 0);
  return { items, remainingCap: insuranceSum * CAP_MULTIPLIER };
}

function reimbursementRate(item: Item): number {
  return (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL ? REDUCED_REIMBURSEMENT_RATE : 1;
}

function validateDamageAmount(amount: number): void {
  if (amount < 0) throw new Error('Damage amount must not be negative');
}

function damageReimbursement(item: Item, amount: number): number {
  validateDamageAmount(amount);
  return Math.max(0, amount * reimbursementRate(item) - DEDUCTIBLE);
}

function coveredDamages(items: Item[], damages: Damage[]): { item: Item; amount: number }[] {
  const available = [...items];
  return damages.map(damage => {
    const index = available.findIndex(insured => insured.type === damage.itemType);
    if (index < 0) throw new Error(`Damage exceeds policy coverage for: ${damage.itemType}`);
    const [item] = available.splice(index, 1);
    return { item, amount: damage.amount };
  });
}

export function claim(policy: Policy, damages: Damage[]): { payout: number; remainingCap: number } {
  const reimbursement = coveredDamages(policy.items, damages)
    .reduce((total, damage) => total + damageReimbursement(damage.item, damage.amount), 0);
  const payout = Math.min(policy.remainingCap, Math.floor(reimbursement));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

const PROCESSING_FEE = 5;
const BASE_PREMIUMS: Record<string, number> = {
  sword: 100, amulet: 60, staff: 80, potion: 40, rune: 25, moonstone: 25,
};
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const PERCENT = 100;
const INITIAL_ASSESSMENT = 10;
const CURSE_SURCHARGE = 50;
const HIGH_ENCHANTMENT = 5;
const ENCHANTMENT_SURCHARGE = 30;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 20;
const FOLLOW_UP_DISCOUNT = 15;

function groupBasePremium(type: string, count: number): number {
  if (!Object.hasOwn(BASE_PREMIUMS, type)) throw new Error(`Unknown item type: ${type}`);
  return (type === 'rune' || type === 'moonstone') && count === BLOCK_SIZE
    ? BLOCK_PREMIUM : BASE_PREMIUMS[type] * count;
}

export function basePremium(items: Item[]): number {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
  let total = 0;
  for (const [type, count] of counts) {
    total += groupBasePremium(type, count);
  }
  return total;
}

function itemRiskSurcharge(item: Item): number {
  const rate = (item.cursed ? CURSE_SURCHARGE : 0)
    + ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT ? ENCHANTMENT_SURCHARGE : 0);
  return basePremium([item]) * rate / PERCENT;
}

function contractAdjustmentRate(yearsWithMHPCO: number, previousContracts: number): number {
  return INITIAL_ASSESSMENT - (yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT : 0)
    - (previousContracts > 0 ? FOLLOW_UP_DISCOUNT : 0);
}

export function quotePremium(items: Item[], yearsWithMHPCO: number, previousContracts: number): number {
  const base = basePremium(items);
  const risk = items.reduce((total, item) => total + itemRiskSurcharge(item), 0);
  const contractRate = contractAdjustmentRate(yearsWithMHPCO, previousContracts);
  return Math.ceil(base + risk + base * contractRate / PERCENT + PROCESSING_FEE);
}
