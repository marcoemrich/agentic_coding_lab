const firstAssessmentRate = 0.1;
const swordBasePremium = 100;
const amuletBasePremium = 60;
const staffBasePremium = 80;
const potionBasePremium = 40;
const componentBasePremium = 25;
const blockSize = 3;
const blockBasePremium = 60;
const componentTypes = ["rune", "moonstone"];
const basePremiums = new Map([
  ["sword", swordBasePremium],
  ["amulet", amuletBasePremium],
  ["staff", staffBasePremium],
  ["potion", potionBasePremium],
  ...componentTypes.map(type => [type, componentBasePremium] as const),
]);

function itemBasePremium(itemType: string): number {
  const premium = basePremiums.get(itemType);
  if (premium === undefined) throw new Error(`Unknown item type: ${itemType}`);
  return premium;
}

function hasComponentBlock(items: { type: string }[], componentType: string): boolean {
  return items.filter(item => item.type === componentType).length === blockSize;
}

function componentBlockSavings(items: { type: string }[]): number {
  const blocks = componentTypes.filter(type => hasComponentBlock(items, type));
  return blocks.length * (blockSize * componentBasePremium - blockBasePremium);
}

function policyBasePremium(items: { type: string }[]): number {
  const unbundled = items.reduce((sum, item) => sum + itemBasePremium(item.type), 0);
  return unbundled - componentBlockSavings(items);
}

function firstInsuranceAssessment(basePremium: number): number {
  return basePremium * firstAssessmentRate;
}

type QuoteItem = { type: string; cursed?: boolean; enchantment?: number };

const curseRate = 0.5;

function cursedItemSurcharges(items: QuoteItem[]): number {
  return items.reduce((sum, item) => sum + (item.cursed ? itemBasePremium(item.type) * curseRate : 0), 0);
}

const highEnchantment = 5;
const enchantmentRate = 0.3;

function enchantedItemSurcharges(items: QuoteItem[]): number {
  return items.reduce((sum, item) => sum + ((item.enchantment ?? 0) >= highEnchantment
    ? itemBasePremium(item.type) * enchantmentRate : 0), 0);
}

function premiumWithItemRisk(basePremium: number, items: QuoteItem[]): number {
  return basePremium + cursedItemSurcharges(items) + enchantedItemSurcharges(items);
}

const processingFee = 5;

function billablePremium(adjustedPremium: number): number {
  return Math.ceil(adjustedPremium + processingFee);
}

const loyaltyYears = 2;
const loyaltyRate = 0.2;

function loyaltyDiscount(basePremium: number, years: number): number {
  return years >= loyaltyYears ? basePremium * loyaltyRate : 0;
}

const followUpRate = 0.15;

function followUpDiscount(basePremium: number, followUp: boolean): number {
  return followUp ? basePremium * followUpRate : 0;
}

export function quotePremium(items: QuoteItem[], years: number, followUp: boolean): number {
  const basePremium = policyBasePremium(items);
  const adjustedPremium = premiumWithItemRisk(basePremium, items)
    + firstInsuranceAssessment(basePremium) - loyaltyDiscount(basePremium, years) - followUpDiscount(basePremium, followUp);
  return billablePremium(adjustedPremium);
}
