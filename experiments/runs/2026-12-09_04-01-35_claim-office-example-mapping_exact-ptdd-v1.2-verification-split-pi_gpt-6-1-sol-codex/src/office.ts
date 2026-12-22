export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}
export interface Damage { itemType: string; amount: number }
export interface Quote { op: 'quote'; items: Item[] }
export interface Claim {
  op: 'claim';
  policy: number;
  incident: { cause: string; damages: Damage[] };
}
export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: (Quote | Claim)[];
}
export interface Result { premium?: number; payout?: number; remainingCap?: number }
const PROCESSING_FEE = 5;

const COMPONENT_BASE = 25;
const BASE_PREMIUMS: Record<string, number> = {
  sword: 100, amulet: 60, staff: 80, potion: 40,
  rune: COMPONENT_BASE, moonstone: COMPONENT_BASE,
};
const INITIAL_ASSESSMENT = 0.1;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 0.2;
const FOLLOW_UP_DISCOUNT = 0.15;
const CURSE_SURCHARGE = 0.5;
const HIGH_ENCHANTMENT = 5;
const ENCHANTMENT_SURCHARGE = 0.3;

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

function belongsToComponentBlock(item: Item, items: Item[]): boolean {
  const component = item.type === 'rune' || item.type === 'moonstone';
  return component && items.filter(other => other.type === item.type).length === BLOCK_SIZE;
}

function itemBasePremium(item: Item, items: Item[]): number {
  if (belongsToComponentBlock(item, items)) return BLOCK_PREMIUM / BLOCK_SIZE;
  return BASE_PREMIUMS[item.type] ?? 0;
}

function enchantmentRiskRate(item: Item): number {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT ? ENCHANTMENT_SURCHARGE : 0;
}

function itemRiskRate(item: Item): number {
  const curse = item.cursed ? CURSE_SURCHARGE : 0;
  return curse + enchantmentRiskRate(item);
}

function loyaltyDiscountRate(yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT : 0;
}

function policyPremiumAdjustment(base: number, yearsWithMHPCO: number, followUp: boolean): number {
  const loyalty = loyaltyDiscountRate(yearsWithMHPCO);
  const followUpDiscount = followUp ? FOLLOW_UP_DISCOUNT : 0;
  return base * INITIAL_ASSESSMENT - base * loyalty - base * followUpDiscount;
}

function validateInsurableItems(items: Item[]): void {
  for (const item of items) {
    if (!Object.hasOwn(BASE_PREMIUMS, item.type)) throw new Error(`Unknown item type: ${item.type}`);
  }
}

function quotePremium(items: Item[], yearsWithMHPCO: number, followUp: boolean): number {
  const base = items.reduce((sum, item) => sum + itemBasePremium(item, items), 0);
  const risk = items.reduce((sum, item) => sum + itemBasePremium(item, items) * itemRiskRate(item), 0);
  return Math.ceil(base + risk + policyPremiumAdjustment(base, yearsWithMHPCO, followUp) + PROCESSING_FEE);
}

interface Policy { items: Item[]; remainingCap: number }
const COMPONENT_VALUE = 250;
const INSURANCE_VALUES: Record<string, number> = {
  sword: 1000, amulet: 600, staff: 800, potion: 400,
  rune: COMPONENT_VALUE, moonstone: COMPONENT_VALUE,
};
const CAP_MULTIPLIER = 2;
const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;

function initialCap(items: Item[]): number {
  return items.reduce((sum, item) => sum + INSURANCE_VALUES[item.type], 0) * CAP_MULTIPLIER;
}

function reimbursementRate(item: Item): number {
  return (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL ? REDUCED_REIMBURSEMENT_RATE : 1;
}

function matchInsuredItem(items: Item[], itemType: string): Item {
  const index = items.findIndex(insured => insured.type === itemType);
  if (index < 0) throw new Error(`Uninsured damage: ${itemType}`);
  return items.splice(index, 1)[0];
}

function coveredDamages(items: Item[], damages: Damage[]): { item: Item; amount: number }[] {
  const availableItems = [...items];
  return damages.map(damage => ({
    item: matchInsuredItem(availableItems, damage.itemType), amount: damage.amount,
  }));
}

function validateDamageAmounts(damages: Damage[]): void {
  if (damages.some(damage => damage.amount < 0)) throw new Error('Damage amount cannot be negative');
}

function payClaim(policy: Policy, damages: Damage[]): Result {
  validateDamageAmounts(damages);
  const desired = coveredDamages(policy.items, damages).reduce((sum, damage) =>
    sum + Math.max(0, damage.amount * reimbursementRate(damage.item) - DEDUCTIBLE), 0);
  return settleAgainstCap(policy, desired);
}

function settleAgainstCap(policy: Policy, desired: number): Result {
  const payout = Math.floor(Math.min(desired, policy.remainingCap));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function processScenario(scenario: Scenario): { results: Result[] } {
  let contracts = 0;
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index) => {
    if (step.op === 'claim') return payClaim(policies.get(step.policy)!, step.incident.damages);
    validateInsurableItems(step.items);
    const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, contracts > 0);
    policies.set(index, { items: step.items, remainingCap: initialCap(step.items) });
    contracts++;
    return { premium };
  });
  return { results };
}
