import { CATALOG, type ItemType } from "./catalog";
import type { Item } from "./scenario";

const PERCENT = 100;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const PROCESSING_FEE = 5;

const CURSED_PERCENT = 50;
const ENCHANTED_PERCENT = 30;
const ENCHANTED_FROM_LEVEL = 5;

const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_PERCENT = 20;
const LOYALTY_FROM_YEARS = 2;
const FOLLOW_UP_PERCENT = 15;

export interface QuoteContext {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);

const groupPremium = (type: ItemType, count: number): number => {
  const { isComponent, basePremium } = CATALOG[type];
  return isComponent && count === BLOCK_SIZE ? BLOCK_PREMIUM : count * basePremium;
};

const policyBasePremium = (items: Item[]): number => {
  const types = [...new Set(items.map((item) => item.type))];
  return sum(
    types.map((type) => groupPremium(type, items.filter((item) => item.type === type).length)),
  );
};

const itemSurchargePercent = ({ cursed, enchantment }: Item): number =>
  (cursed ? CURSED_PERCENT : 0) +
  (enchantment !== undefined && enchantment >= ENCHANTED_FROM_LEVEL ? ENCHANTED_PERCENT : 0);

const policyModifierPercent = ({ yearsWithMHPCO, isFollowUp }: QuoteContext): number =>
  FIRST_INSURANCE_PERCENT -
  (yearsWithMHPCO >= LOYALTY_FROM_YEARS ? LOYALTY_PERCENT : 0) -
  (isFollowUp ? FOLLOW_UP_PERCENT : 0);

export const calculatePremium = (items: Item[], context: QuoteContext): number => {
  // Summed in hundredths of a G so that all intermediate amounts are exact integers.
  const policyHundredths = policyBasePremium(items) * (PERCENT + policyModifierPercent(context));
  // A component in a building block is still surcharged on its individual base premium.
  const surchargeHundredths = sum(
    items.map((item) => CATALOG[item.type].basePremium * itemSurchargePercent(item)),
  );
  return Math.ceil((policyHundredths + surchargeHundredths) / PERCENT) + PROCESSING_FEE;
};
