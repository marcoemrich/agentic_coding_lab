import { lookUpItemType, type Item } from './catalog.js';

export interface CustomerStanding {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

const PROCESSING_FEE = 5;
const PERCENT = 100;

const CURSE_PERCENT = 50;
const HIGH_ENCHANTMENT_PERCENT = 30;
const HIGH_ENCHANTMENT_LEVEL = 5;

const INITIAL_ASSESSMENT_PERCENT = 10;
const LOYALTY_PERCENT = 20;
const LOYALTY_YEARS = 2;
const FOLLOW_UP_PERCENT = 15;

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

export function calculatePremium(items: Item[], customer: CustomerStanding): number {
  const base = policyBasePremium(items);
  // Summed in hundredths of a G, so everything stays an exact integer until the final rounding.
  const surcharges = items.reduce((sum, item) => sum + itemSurchargeHundredths(item), 0);
  const total = base * (PERCENT + policyModifierPercent(customer)) + surcharges;
  return Math.ceil(total / PERCENT) + PROCESSING_FEE;
}

function policyModifierPercent({ yearsWithMHPCO, isFollowUp }: CustomerStanding): number {
  const loyalty = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_PERCENT : 0;
  const followUp = isFollowUp ? FOLLOW_UP_PERCENT : 0;
  return INITIAL_ASSESSMENT_PERCENT - loyalty - followUp;
}

function itemSurchargeHundredths({ type, cursed = false, enchantment = 0 }: Item): number {
  const curse = cursed ? CURSE_PERCENT : 0;
  const highEnchantment = enchantment >= HIGH_ENCHANTMENT_LEVEL ? HIGH_ENCHANTMENT_PERCENT : 0;
  return lookUpItemType(type).basePremium * (curse + highEnchantment);
}

function policyBasePremium(items: Item[]): number {
  const counts = new Map<string, number>();
  for (const { type } of items) {
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  return [...counts].reduce((sum, [type, count]) => sum + groupBasePremium(type, count), 0);
}

function groupBasePremium(type: string, count: number): number {
  const { basePremium, isComponent } = lookUpItemType(type);
  return isComponent && count === BLOCK_SIZE ? BLOCK_PREMIUM : count * basePremium;
}
