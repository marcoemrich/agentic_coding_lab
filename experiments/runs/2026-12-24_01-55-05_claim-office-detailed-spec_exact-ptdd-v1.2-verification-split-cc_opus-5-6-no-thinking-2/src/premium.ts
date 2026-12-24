import { basePremium, COMPONENT } from "./catalogue";
import type { Item } from "./catalogue";

interface CustomerHistory {
  yearsWithMHPCO: number;
  earlierQuotes: number;
}

const PROCESSING_FEE = 5;
const COMPONENT_TYPES = ["rune", "moonstone"];
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;
const CURSED_PERCENT = 50;
const ENCHANTED_PERCENT = 30;
const RISKY_ENCHANTMENT = 5;
const FIRST_INSURANCE_PERCENT = 10;
const FOLLOW_UP_PERCENT = 15;
const LOYALTY_PERCENT = 20;
const LOYAL_YEARS = 2;
const PERCENT = 100;

function percentOf(percent: number, amount: number): number {
  return (amount * percent) / PERCENT;
}

function formsBuildingBlock(componentType: string, items: Item[]): boolean {
  return items.filter((item) => item.type === componentType).length === BLOCK_SIZE;
}

function buildingBlockReduction(items: Item[]): number {
  const blocks = COMPONENT_TYPES.filter((type) => formsBuildingBlock(type, items));
  return blocks.length * (BLOCK_SIZE * COMPONENT.basePremium - BLOCK_BASE_PREMIUM);
}

function policyBasePremium(items: Item[]): number {
  const individually = items.reduce((sum, item) => sum + basePremium(item), 0);
  return individually - buildingBlockReduction(items);
}

function riskSurcharge(item: Item): number {
  const cursed = item.cursed ? CURSED_PERCENT : 0;
  const enchanted = (item.enchantment ?? 0) >= RISKY_ENCHANTMENT ? ENCHANTED_PERCENT : 0;
  return percentOf(cursed + enchanted, basePremium(item));
}

function policyWidePercent({ yearsWithMHPCO, earlierQuotes }: CustomerHistory): number {
  const loyalty = yearsWithMHPCO >= LOYAL_YEARS ? LOYALTY_PERCENT : 0;
  const followUp = earlierQuotes > 0 ? FOLLOW_UP_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyalty - followUp;
}

export function quotePremium(items: Item[], history: CustomerHistory): number {
  const base = policyBasePremium(items);
  const risk = items.reduce((sum, item) => sum + riskSurcharge(item), 0);
  const modifiers = percentOf(policyWidePercent(history), base);
  return Math.ceil(base + risk + modifiers + PROCESSING_FEE);
}
