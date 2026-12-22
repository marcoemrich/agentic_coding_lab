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

export function createPolicy(items: Item[]): Policy {
  return { items, remainingCap: initialPayoutCap(items) };
}

export function claim(policy: Policy, damages: Damage[]): { payout: number; remainingCap: number } {
  const desired = assessClaimDamages(policy.items, damages);
  const payout = roundFinalPayout(capLimitedPayout(desired, policy.remainingCap));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

function assessClaimDamages(items: Item[], damages: Damage[]): number {
  const availableItems = [...items];
  return damages.reduce((total, damage) => total + damageReimbursement(
    damage, takeInsuredItemForDamage(availableItems, damage),
  ), 0);
}

function takeInsuredItemForDamage(items: Item[], damage: Damage): Item {
  const index = items.findIndex(item => item.type === damage.itemType);
  if (index < 0) {
    throw new Error(`Damage references an uninsured item: ${damage.itemType}`);
  }
  return items.splice(index, 1)[0];
}

function roundFinalPayout(payout: number): number {
  return Math.floor(payout);
}

function capLimitedPayout(desiredPayout: number, remainingCap: number): number {
  return Math.min(desiredPayout, remainingCap);
}

function damageReimbursement(damage: Damage, item: Item): number {
  requireNonNegativeDamageAmount(damage.amount);
  const reimbursement = damage.amount * reimbursementFraction(item);
  return Math.max(0, reimbursement - DEDUCTIBLE);
}

function requireNonNegativeDamageAmount(amount: number): void {
  if (amount < 0) {
    throw new Error('Damage amount must not be negative');
  }
}

function reimbursementFraction(item: Item): number {
  return (item.enchantment ?? 0) >= CLAIM_ENCHANTMENT
    ? ENCHANTED_REIMBURSEMENT_RATE : 1;
}

const PROCESSING_FEE = 5;
const DEDUCTIBLE = 100;
const CLAIM_ENCHANTMENT = 8;
const ENCHANTED_REIMBURSEMENT_RATE = 0.5;
const COMPONENT_INSURANCE_VALUE = 250;
const INSURANCE_VALUES: Record<string, number> = {
  sword: 1000, amulet: 600, staff: 800, potion: 400,
  rune: COMPONENT_INSURANCE_VALUE, moonstone: COMPONENT_INSURANCE_VALUE,
};
const CAP_MULTIPLIER = 2;
const COMPONENT_BASE_PREMIUM = 25;
const BASE_PREMIUMS: Record<string, number> = {
  sword: 100, amulet: 60, staff: 80, potion: 40,
  rune: COMPONENT_BASE_PREMIUM, moonstone: COMPONENT_BASE_PREMIUM,
};
const INITIAL_ASSESSMENT_RATE = 0.1;
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;
const CURSED_RATE = 0.5;
const HIGH_ENCHANTMENT = 5;
const ENCHANTMENT_RATE = 0.3;
const LOYALTY_YEARS = 2;
const LOYALTY_RATE = 0.2;
const FOLLOW_UP_RATE = 0.15;

function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + INSURANCE_VALUES[item.type], 0);
}

function initialPayoutCap(items: Item[]): number {
  return insuranceSum(items) * CAP_MULTIPLIER;
}

function buildingBlockBasePremium(items: Item[]): number | undefined {
  if (items.length === BLOCK_SIZE && ['rune', 'moonstone'].includes(items[0].type)) {
    return BLOCK_BASE_PREMIUM;
  }
  return undefined;
}

function alikeItemsBasePremium(items: Item[]): number {
  return buildingBlockBasePremium(items) ?? items.length * BASE_PREMIUMS[items[0].type];
}

function policyBasePremium(items: Item[]): number {
  const types = [...new Set(items.map(item => item.type))];
  return types.reduce((total, type) => {
    const alike = items.filter(item => item.type === type);
    return total + alikeItemsBasePremium(alike);
  }, 0);
}

function initialAssessmentSurcharge(policyBase: number): number {
  return policyBase * INITIAL_ASSESSMENT_RATE;
}

function curseRiskSurcharge(items: Item[]): number {
  return items.reduce((total, item) => total + (item.cursed ? BASE_PREMIUMS[item.type] * CURSED_RATE : 0), 0);
}

function enchantmentRiskSurcharge(items: Item[]): number {
  return items.reduce((total, item) => total + ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT
    ? BASE_PREMIUMS[item.type] * ENCHANTMENT_RATE : 0), 0);
}

function roundFinalPremium(premium: number): number {
  return Math.ceil(premium);
}

function loyaltyDiscount(policyBase: number, yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= LOYALTY_YEARS ? policyBase * LOYALTY_RATE : 0;
}

function followUpContractDiscount(policyBase: number, followUp: boolean): number {
  return followUp ? policyBase * FOLLOW_UP_RATE : 0;
}

export function quote(items: Item[], yearsWithMHPCO = 0, followUp = false): number {
  for (const item of items) {
    if (!Object.hasOwn(BASE_PREMIUMS, item.type)) {
      throw new Error(`Unknown item type: ${item.type}`);
    }
  }
  const base = policyBasePremium(items);
  const risk = curseRiskSurcharge(items) + enchantmentRiskSurcharge(items);
  const loyalty = loyaltyDiscount(base, yearsWithMHPCO);
  const followUpDiscount = followUpContractDiscount(base, followUp);
  return roundFinalPremium(base + risk - loyalty + initialAssessmentSurcharge(base) - followUpDiscount + PROCESSING_FEE);
}
