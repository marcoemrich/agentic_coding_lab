export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}
export interface Damage { itemType: string; amount: number }
export type Step = { op: 'quote'; items: Item[] } | {
  op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] };
};
export interface Scenario { customer: { yearsWithMHPCO: number }; steps: Step[] }
export interface Result { premium?: number; payout?: number; remainingCap?: number }
const PROCESSING_FEE = 5;
const COMPONENT_BASE = 25;
const COMPONENT_TYPES = ['rune', 'moonstone'];
const BASE_PREMIUMS: Record<string, number> = { sword: 100, amulet: 60, staff: 80, potion: 40 }; 
const INITIAL_ASSESSMENT = 0.1;
function isInsurableItemType(type: string): boolean {
  return COMPONENT_TYPES.includes(type) || Object.hasOwn(BASE_PREMIUMS, type);
}

function basePremiumForItem(item: Item): number {
  if (!isInsurableItemType(item.type)) throw new Error(`Unknown item type: ${item.type}`);
  if (COMPONENT_TYPES.includes(item.type)) return COMPONENT_BASE;
  return BASE_PREMIUMS[item.type];
}

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
function blockDiscountForAlikeComponents(count: number): number {
  return count === BLOCK_SIZE ? BLOCK_SIZE * COMPONENT_BASE - BLOCK_PREMIUM : 0;
}

function componentBlockDiscount(items: Item[]): number {
  return COMPONENT_TYPES.reduce((discount, type) => discount
    + blockDiscountForAlikeComponents(items.filter(item => item.type === type).length), 0);
}

function basePremiumForItems(items: Item[]): number {
  const ordinaryBase = items.reduce((sum, item) => sum + basePremiumForItem(item), 0);
  return ordinaryBase - componentBlockDiscount(items);
}

function initialAssessment(basePremium: number): number {
  return basePremium * INITIAL_ASSESSMENT;
}

const CURSE_SURCHARGE = 0.5;
function curseSurchargeForItems(items: Item[]): number {
  return items.reduce((sum, item) =>
    sum + (item.cursed ? basePremiumForItem(item) * CURSE_SURCHARGE : 0), 0);
}

const HIGH_ENCHANTMENT = 5;
const ENCHANTMENT_SURCHARGE = 0.3;
function enchantmentSurchargeForItems(items: Item[]): number {
  return items.reduce((sum, item) => sum + ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT
    ? basePremiumForItem(item) * ENCHANTMENT_SURCHARGE : 0), 0);
}

const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 0.2;
function loyaltyDiscount(basePremium: number, yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= LOYALTY_YEARS ? basePremium * LOYALTY_DISCOUNT : 0;
}

const FOLLOW_UP_DISCOUNT = 0.15;
function followUpDiscount(basePremium: number, previousContracts: number): number {
  return previousContracts > 0 ? basePremium * FOLLOW_UP_DISCOUNT : 0;
}

function roundFinalPremium(premium: number): number {
  return Math.ceil(premium);
}

const INSURANCE_VALUES: Record<string, number> = {
  sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250,
};
const CAP_MULTIPLIER = 2;
function insuranceSumForItems(items: Item[]): number {
  return items.reduce((sum, item) => sum + INSURANCE_VALUES[item.type], 0);
}

function insuranceCapForItems(items: Item[]): number {
  return CAP_MULTIPLIER * insuranceSumForItems(items);
}

function assertNonNegativeDamageAmount(amount: number): void {
  if (amount < 0) throw new Error('Damage amount must not be negative');
}

const REDUCED_REIMBURSEMENT_LEVEL = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;
function reimbursementForDamage(damage: Damage, item: Item): number {
  assertNonNegativeDamageAmount(damage.amount);
  return (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL
    ? damage.amount * HIGH_ENCHANTMENT_REIMBURSEMENT : damage.amount;
}

const DEDUCTIBLE = 100;
function payoutAfterDeductible(reimbursement: number): number {
  return Math.max(0, reimbursement - DEDUCTIBLE);
}

function takeCoveredItem(availableItems: Item[], itemType: string): Item {
  const index = availableItems.findIndex(item => item.type === itemType);
  if (index < 0) throw new Error(`Damage exceeds policy coverage: ${itemType}`);
  const [item] = availableItems.splice(index, 1);
  return item;
}

function payoutForDamages(items: Item[], damages: Damage[]): number {
  const availableItems = [...items];
  return damages.reduce((sum, damage) => {
    const item = takeCoveredItem(availableItems, damage.itemType);
    return sum + payoutAfterDeductible(reimbursementForDamage(damage, item));
  }, 0);
}

function finalPayoutWithinCap(desiredPayout: number, remainingCap: number): number {
  return Math.floor(Math.min(remainingCap, desiredPayout));
}

function quotePremium(items: Item[], yearsWithMHPCO: number, previousContracts: number): number {
  const base = basePremiumForItems(items);
  const curse = curseSurchargeForItems(items);
  const enchantment = enchantmentSurchargeForItems(items);
  const followUp = followUpDiscount(base, previousContracts);
  return roundFinalPremium(base + initialAssessment(base) + PROCESSING_FEE + curse + enchantment
    - loyaltyDiscount(base, yearsWithMHPCO) - followUp);
}

function settleClaim(items: Item[], damages: Damage[], remainingCap: number) {
  const payout = finalPayoutWithinCap(payoutForDamages(items, damages), remainingCap);
  return { payout, remainingCap: remainingCap - payout };
}

export function runScenario(scenario: Scenario): { results: Result[] } {
  let contracts = 0;
  const remainingCaps = new Map<number, number>();
  return { results: scenario.steps.map((step, index) => {
    if (step.op === 'claim') {
      const policy = scenario.steps[step.policy];
      if (policy.op !== 'quote') throw new Error('Policy must refer to a quote');
      const cap = remainingCaps.get(step.policy)!;
      const settlement = settleClaim(policy.items, step.incident.damages, cap);
      remainingCaps.set(step.policy, settlement.remainingCap);
      return settlement;
    }
    remainingCaps.set(index, insuranceCapForItems(step.items));
    const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, contracts);
    contracts++;
    return { premium };
  }) };
}
