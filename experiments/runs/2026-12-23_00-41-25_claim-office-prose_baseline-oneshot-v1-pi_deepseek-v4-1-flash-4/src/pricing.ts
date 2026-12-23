import {
  COMPONENT_BLOCK_PREMIUM_PER_ITEM,
  COMPONENT_BLOCK_SIZE,
  COMPONENT_FALLBACK,
  CURSED_FACTOR,
  FIRST_CONTRACT_FACTOR,
  HIGH_ENCHANTMENT_FACTOR,
  HIGH_ENCHANTMENT_QUOTE_THRESHOLD,
  ITEM_CATALOG,
  LOYALTY_FACTOR,
  LOYALTY_YEARS,
  MAIN_ITEM_TYPES,
  PROCESSING_FEE,
  REPEAT_CONTRACT_FACTOR,
} from './constants.js';
import { add, ceilToWhole, Fraction, multiply, whole } from './fraction.js';
import { InsuredItem, ItemInput } from './types.js';

const lookupCatalog = (type: string): { value: number; premium: number } =>
  ITEM_CATALOG[type] ?? COMPONENT_FALLBACK;

export const isComponent = (type: string): boolean => !MAIN_ITEM_TYPES.has(type);

const countByType = (items: ItemInput[]): Map<string, number> => {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
  }
  return counts;
};

const buildBasePremiums = (items: ItemInput[]): number[] => {
  const counts = countByType(items);
  const seen = new Map<string, number>();
  return items.map((item) => {
    const catalog = lookupCatalog(item.type);
    if (!isComponent(item.type)) return catalog.premium;
    const total = counts.get(item.type) ?? 0;
    const blockItems = total - (total % COMPONENT_BLOCK_SIZE);
    const position = seen.get(item.type) ?? 0;
    seen.set(item.type, position + 1);
    return position < blockItems ? COMPONENT_BLOCK_PREMIUM_PER_ITEM : catalog.premium;
  });
};

const itemRiskFactor = (item: InsuredItem): Fraction => {
  let factor = whole(1);
  if (item.cursed) factor = multiply(factor, CURSED_FACTOR);
  if (item.enchantment >= HIGH_ENCHANTMENT_QUOTE_THRESHOLD) {
    factor = multiply(factor, HIGH_ENCHANTMENT_FACTOR);
  }
  return factor;
};

export const buildInsuredItems = (items: ItemInput[]): InsuredItem[] => {
  const basePremiums = buildBasePremiums(items);
  return items.map((item, index) => ({
    type: item.type,
    material: item.material ?? 'unknown',
    enchantment: item.enchantment ?? 0,
    cursed: item.cursed ?? false,
    insuranceValue: lookupCatalog(item.type).value,
    basePremium: basePremiums[index],
  }));
};

const contractFactor = (yearsWithMHPCO: number, quoteIndex: number): Fraction => {
  let factor = whole(1);
  if (yearsWithMHPCO >= LOYALTY_YEARS) factor = multiply(factor, LOYALTY_FACTOR);
  factor = multiply(
    factor,
    quoteIndex === 0 ? FIRST_CONTRACT_FACTOR : REPEAT_CONTRACT_FACTOR,
  );
  return factor;
};

export const computePremium = (
  items: InsuredItem[],
  yearsWithMHPCO: number,
  quoteIndex: number,
): number => {
  let riskPremium = whole(0);
  for (const item of items) {
    const itemPremium = multiply(whole(item.basePremium), itemRiskFactor(item));
    riskPremium = add(riskPremium, itemPremium);
  }
  const adjusted = multiply(riskPremium, contractFactor(yearsWithMHPCO, quoteIndex));
  return ceilToWhole(add(adjusted, whole(PROCESSING_FEE)));
};
