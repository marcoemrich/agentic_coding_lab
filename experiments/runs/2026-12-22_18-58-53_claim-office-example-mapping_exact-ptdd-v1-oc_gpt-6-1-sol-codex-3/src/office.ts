const processingFee = 5;
const firstInsuranceRate = 0.1;
const curseRate = 0.5;
const highEnchantmentLevel = 5;
const enchantmentRate = 0.3;
const loyaltyYears = 2;
const loyaltyRate = 0.2;
const followUpRate = 0.15;
const blockSize = 3;
const blockDiscount = 15;
const basePremiums: Record<string, number> = {
  sword: 100, amulet: 60, staff: 80, potion: 40, rune: 25, moonstone: 25,
};

export type Item = { type: string; material?: string; enchantment?: number; cursed?: boolean };

function itemBasePremium(item: Item): number {
  if (!Object.hasOwn(basePremiums, item.type)) throw new Error(`Unknown item type: ${item.type}`);
  return basePremiums[item.type];
}

function componentBlockDiscount(items: Item[]): number {
  return ["rune", "moonstone"].reduce((discount, type) => {
    const count = items.filter(item => item.type === type).length;
    return discount + (count === blockSize ? blockDiscount : 0);
  }, 0);
}

function policyBasePremium(items: Item[]): number {
  const total = items.reduce((sum, item) => sum + itemBasePremium(item), 0);
  return total - componentBlockDiscount(items);
}

function curseSurcharge(item: Item): number {
  return item.cursed ? itemBasePremium(item) * curseRate : 0;
}

function enchantmentSurcharge(item: Item): number {
  return (item.enchantment ?? 0) >= highEnchantmentLevel ? itemBasePremium(item) * enchantmentRate : 0;
}

function loyaltyDiscount(base: number, yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= loyaltyYears ? base * loyaltyRate : 0;
}

function followUpDiscount(base: number, previousContracts: number): number {
  return previousContracts > 0 ? base * followUpRate : 0;
}

export function quotePremium(items: Item[], yearsWithMHPCO: number, previousContracts: number): number {
  const base = policyBasePremium(items);
  const risk = items.reduce((sum, item) => sum + curseSurcharge(item) + enchantmentSurcharge(item), 0);
  const discounts = loyaltyDiscount(base, yearsWithMHPCO) + followUpDiscount(base, previousContracts);
  return Math.ceil(base + risk + base * firstInsuranceRate - discounts + processingFee);
}
