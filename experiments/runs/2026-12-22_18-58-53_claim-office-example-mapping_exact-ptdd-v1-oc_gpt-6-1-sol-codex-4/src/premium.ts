import { itemBasePremium, type Item } from "./items.js";

const processingFee = 5;
const firstInsuranceRate = 0.1;
const curseRate = 0.5;
const highEnchantmentLevel = 5;
const enchantmentRate = 0.3;
const loyaltyYears = 2;
const loyaltyRate = 0.2;
const followUpRate = 0.15;

function curseSurcharge(item: Item, base: number): number {
  return item.cursed ? base * curseRate : 0;
}

function enchantmentSurcharge(item: Item, base: number): number {
  return (item.enchantment ?? 0) >= highEnchantmentLevel
    ? base * enchantmentRate : 0;
}

function loyaltyDiscount(base: number, yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= loyaltyYears ? base * loyaltyRate : 0;
}

function followUpDiscount(base: number, previousContracts: number): number {
  return previousContracts > 0 ? base * followUpRate : 0;
}

export function quotePremium(items: Item[], yearsWithMHPCO: number, previousContracts: number): number {
  const base = items.reduce((sum, item) => sum + itemBasePremium(item, items), 0);
  const risk = items.reduce((sum, item) => {
    const itemBase = itemBasePremium(item, items);
    return sum + curseSurcharge(item, itemBase) + enchantmentSurcharge(item, itemBase);
  }, 0);
  const loyalty = loyaltyDiscount(base, yearsWithMHPCO);
  const followUp = followUpDiscount(base, previousContracts);
  return Math.ceil(base + risk + base * firstInsuranceRate - loyalty - followUp + processingFee);
}
