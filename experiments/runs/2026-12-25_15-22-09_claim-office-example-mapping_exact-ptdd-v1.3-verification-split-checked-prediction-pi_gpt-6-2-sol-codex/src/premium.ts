import { catalogueEntry, type Item } from './catalogue.js';

const PERCENT_SCALE = 100;
const HIGH_ENCHANTMENT = 5;
const ENCHANTMENT_SURCHARGE_PERCENT = 30;
const CURSE_SURCHARGE_PERCENT = 50;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT_PERCENT = 20;
const INITIAL_ASSESSMENT_PERCENT = 10;
const PROCESSING_FEE = 5;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;

function roundPremiumInOfficeFavor(premium: number) {
  return Math.ceil(premium);
}

function itemBasePremiums(items: Item[]) {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return items.map(({ type }) => {
    const { component, basePremium } = catalogueEntry(type);
    return component && counts.get(type) === COMPONENT_BLOCK_SIZE
      ? COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE
      : basePremium;
  });
}

function itemRiskPercent(item: Item) {
  const curse = item.cursed ? CURSE_SURCHARGE_PERCENT : 0;
  const enchantment = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT ? ENCHANTMENT_SURCHARGE_PERCENT : 0;
  return curse + enchantment;
}

function customerDiscountPercent(yearsWithMHPCO: number, hasPreviousContract: boolean) {
  const loyalty = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT_PERCENT : 0;
  const followUp = hasPreviousContract ? FOLLOW_UP_DISCOUNT_PERCENT : 0;
  return loyalty + followUp;
}

export function quotePremium(items: Item[], yearsWithMHPCO: number, hasPreviousContract: boolean) {
  const bases = itemBasePremiums(items);
  const base = bases.reduce((sum, premium) => sum + premium, 0);
  const risk = items.reduce((sum, item, index) =>
    sum + bases[index] * itemRiskPercent(item), 0);
  const discount = customerDiscountPercent(yearsWithMHPCO, hasPreviousContract);
  const adjusted = base * (PERCENT_SCALE + INITIAL_ASSESSMENT_PERCENT - discount) + risk;
  return roundPremiumInOfficeFavor(adjusted / PERCENT_SCALE + PROCESSING_FEE);
}
