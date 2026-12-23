import type { QuoteItem } from "./claimOffice.js";

export interface ItemTerms {
  insuranceValue: number;
  basePremium: number;
}

/** Each main item has an insurance value and a base premium. */
const MAIN_ITEMS: Record<string, ItemTerms> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
};

const COMPONENT_TYPES = new Set(["rune", "moonstone"]);
/** Every component is insured at 250 G with a 25 G base premium. */
export const COMPONENT_TERMS: ItemTerms = { insuranceValue: 250, basePremium: 25 };

export function isComponent(item: QuoteItem): boolean {
  return COMPONENT_TYPES.has(item.type);
}

export function itemTerms(item: QuoteItem): ItemTerms {
  if (isComponent(item)) {
    return COMPONENT_TERMS;
  }
  const terms = MAIN_ITEMS[item.type];
  if (terms === undefined) {
    throw new Error(`Unknown item type: ${item.type}`);
  }
  return terms;
}

/** An item without a stated enchantment is unenchanted (level 0). */
export function enchantmentLevel(item: QuoteItem): number {
  return item.enchantment ?? 0;
}
