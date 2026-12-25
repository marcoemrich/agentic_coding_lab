import { percentOf } from "./money";
import { listEntry } from "./price-list";

export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const FIRST_INSURANCE_PERCENT = 10;
const PROCESSING_FEE = 5;
const LOYALTY_PERCENT = 20;
const LOYALTY_YEARS = 2;
const FOLLOW_UP_PERCENT = 15;
const CURSE_PERCENT = 50;
const HIGH_ENCHANTMENT_PERCENT = 30;
const HIGH_ENCHANTMENT_LEVEL = 5;

function alikePremium(type: string, count: number): number {
  const { isComponent, basePremium: listPremium } = listEntry(type);
  const isBlock = isComponent && count === BLOCK_SIZE;
  return isBlock ? BLOCK_PREMIUM : count * listPremium;
}

export function basePremium(items: Item[]): number {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return [...counts].reduce((sum, [type, count]) => sum + alikePremium(type, count), 0);
}

const isHighlyEnchanted = (item: Item) => (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;

function riskSurcharge(item: Item): number {
  const curse = item.cursed ? CURSE_PERCENT : 0;
  const enchantment = isHighlyEnchanted(item) ? HIGH_ENCHANTMENT_PERCENT : 0;
  return percentOf(curse + enchantment, listEntry(item.type).basePremium);
}

export interface ContractHistory {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

function policyModifierPercent({ yearsWithMHPCO, isFollowUp }: ContractHistory): number {
  const loyalty = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_PERCENT : 0;
  const followUp = isFollowUp ? FOLLOW_UP_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyalty - followUp;
}

export function quotePremium(items: Item[], history: ContractHistory): number {
  const base = basePremium(items);
  const surcharges = items.reduce((sum, item) => sum + riskSurcharge(item), 0);
  const modifiers = percentOf(policyModifierPercent(history), base);
  const exactPremium = base + surcharges + modifiers + PROCESSING_FEE;
  return Math.ceil(exactPremium); // rounded in the MHPCO's favor
}
