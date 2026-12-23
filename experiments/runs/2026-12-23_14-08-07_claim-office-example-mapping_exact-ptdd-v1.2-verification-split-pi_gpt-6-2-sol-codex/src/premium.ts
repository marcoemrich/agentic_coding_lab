import { catalogueBasePremium } from './catalogue.js';
import type { Item } from './office.js';

const PROCESSING_FEE = 5;

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const PERCENT_SCALE = 100;
const FIRST_ASSESSMENT_RATE = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_RATE = 20;
const FOLLOW_UP_RATE = 15;
const CURSE_RATE = 50;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_RATE = 30;

function itemCounts(items: Item[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return counts;
}

function blockAdjustedBases(items: Item[]): number[] {
  const counts = itemCounts(items);
  return items.map(({ type }) => {
    const isComponent = type === 'rune' || type === 'moonstone';
    const inBlock = isComponent && counts.get(type) === BLOCK_SIZE;
    return inBlock ? BLOCK_PREMIUM / BLOCK_SIZE : catalogueBasePremium(type);
  });
}

function isHighlyEnchanted(item: Item): boolean {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;
}

function itemRiskSurcharge(item: Item, base: number): number {
  const curseRate = item.cursed ? CURSE_RATE : 0;
  const enchantmentRate = isHighlyEnchanted(item) ? HIGH_ENCHANTMENT_RATE : 0;
  return base * (curseRate + enchantmentRate);
}

function policyAdjustment(base: number, yearsWithMHPCO: number, followUp: boolean): number {
  const loyaltyDiscount = yearsWithMHPCO >= LOYALTY_YEARS ? base * LOYALTY_RATE : 0;
  const followUpDiscount = followUp ? base * FOLLOW_UP_RATE : 0;
  return base * FIRST_ASSESSMENT_RATE - loyaltyDiscount - followUpDiscount;
}

export function quotePremium(items: Item[], yearsWithMHPCO: number, followUp: boolean): number {
  const bases = blockAdjustedBases(items);
  const base = bases.reduce((sum, price) => sum + price, 0);
  const riskSurcharge = bases.reduce((sum, price, index) =>
    sum + itemRiskSurcharge(items[index], price), 0);
  const premiumHundredths = base * PERCENT_SCALE + policyAdjustment(base, yearsWithMHPCO, followUp) + riskSurcharge;
  return Math.ceil(premiumHundredths / PERCENT_SCALE) + PROCESSING_FEE;
}

