const PROCESSING_FEE = 5;
const INITIAL_ASSESSMENT_PERCENT = 10;
const PERCENT_SCALE = 100;
const BASE_PREMIUMS = new Map(Object.entries({
  sword: 100,
  amulet: 60,
  staff: 80,
  potion: 40,
  rune: 25,
  moonstone: 25,
}));

export interface Item {
  type: string;
  cursed?: boolean;
  enchantment?: number;
  material?: string;
}

function initialAssessmentSurcharge(basePremium: number) {
  return basePremium * INITIAL_ASSESSMENT_PERCENT / PERCENT_SCALE;
}

function componentBlockPremium(type: string, count: number): number | undefined {
  const BLOCK_SIZE = 3;
  const BLOCK_PREMIUM = 60;
  if (count === BLOCK_SIZE && (type === "rune" || type === "moonstone")) return BLOCK_PREMIUM;
  return undefined;
}

function basePremiumForType(type: string): number {
  const premium = BASE_PREMIUMS.get(type);
  if (premium === undefined) throw new Error(`Unknown item type: ${type}`);
  return premium;
}

function basePremiumFor(items: Item[]) {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  let premium = 0;
  for (const [type, count] of counts) {
    const unitPremium = basePremiumForType(type);
    premium += componentBlockPremium(type, count) ?? count * unitPremium;
  }
  return premium;
}

function curseSurchargeFor(item: Item): number {
  const CURSE_SURCHARGE_RATE = 0.5;
  return item.cursed ? basePremiumForType(item.type) * CURSE_SURCHARGE_RATE : 0;
}

function enchantmentSurchargeFor(item: Item): number {
  const HIGH_ENCHANTMENT_THRESHOLD = 5;
  const ENCHANTMENT_SURCHARGE_RATE = 0.3;
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD
    ? basePremiumForType(item.type) * ENCHANTMENT_SURCHARGE_RATE
    : 0;
}

function loyaltyDiscountFor(basePremium: number, yearsWithMHPCO: number): number {
  const LOYALTY_MINIMUM_YEARS = 2;
  const LOYALTY_DISCOUNT_RATE = 0.2;
  return yearsWithMHPCO >= LOYALTY_MINIMUM_YEARS ? basePremium * LOYALTY_DISCOUNT_RATE : 0;
}

function followUpContractDiscountFor(basePremium: number, isFollowUp: boolean): number {
  const FOLLOW_UP_CONTRACT_DISCOUNT_RATE = 0.15;
  return isFollowUp ? basePremium * FOLLOW_UP_CONTRACT_DISCOUNT_RATE : 0;
}

export function quotePremium(items: Item[], yearsWithMHPCO: number, isFollowUp: boolean) {
  const basePremium = basePremiumFor(items);
  const curseSurcharge = items.reduce((total, item) => total + curseSurchargeFor(item), 0);
  const enchantmentSurcharge = items.reduce((total, item) => total + enchantmentSurchargeFor(item), 0);
  return Math.ceil(basePremium + curseSurcharge + enchantmentSurcharge
    + initialAssessmentSurcharge(basePremium) - loyaltyDiscountFor(basePremium, yearsWithMHPCO)
    - followUpContractDiscountFor(basePremium, isFollowUp)) + PROCESSING_FEE;
}
