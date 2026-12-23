const processingFee = 5;
const componentBasePremium = 25;
const componentBlockSize = 3;
const componentBlockPremium = 60;
const componentTypes = new Set(["rune", "moonstone"]);
const mainItemBasePremiums = new Map(Object.entries({
  sword: 100,
  amulet: 60,
  staff: 80,
  potion: 40,
}));

export type Item = { type: string; cursed?: boolean; enchantment?: number };

const withFirstAssessment = (basePremium: number) => {
  const firstAssessmentPercent = 10;
  const percentScale = 100;
  return basePremium * (percentScale + firstAssessmentPercent) / percentScale;
};

const curseSurcharge = (item: Item, basePremium: number) => {
  const curseRate = 0.5;
  return item.cursed ? basePremium * curseRate : 0;
};

const highEnchantmentSurcharge = (item: Item, basePremium: number) => {
  const highEnchantmentLevel = 5;
  const highEnchantmentRate = 0.3;
  return (item.enchantment ?? 0) >= highEnchantmentLevel ? basePremium * highEnchantmentRate : 0;
};

const itemRiskSurcharge = (item: Item, basePremium: number) =>
  curseSurcharge(item, basePremium) + highEnchantmentSurcharge(item, basePremium);

const loyaltyDiscount = (yearsWithMHPCO: number, policyBasePremium: number) => {
  const loyaltyYears = 2;
  const loyaltyRate = 0.2;
  return yearsWithMHPCO >= loyaltyYears ? policyBasePremium * loyaltyRate : 0;
};

const followUpContractDiscount = (followUp: boolean, policyBasePremium: number) => {
  const followUpRate = 0.15;
  return followUp ? policyBasePremium * followUpRate : 0;
};

const standardItemBasePremium = (type: string) => {
  if (componentTypes.has(type)) return componentBasePremium;
  const base = mainItemBasePremiums.get(type);
  if (base === undefined) throw new Error(`Unknown item type: ${type}`);
  return base;
};

const itemBasePricing = (items: Item[]) => {
  const componentCounts = new Map<string, number>();
  for (const { type } of items) {
    if (componentTypes.has(type)) componentCounts.set(type, (componentCounts.get(type) ?? 0) + 1);
  }
  return (type: string) => componentCounts.get(type) === componentBlockSize
    ? componentBlockPremium / componentBlockSize : standardItemBasePremium(type);
};

export const quotePremium = (items: Item[], yearsWithMHPCO: number, followUp: boolean) => {
  const basePremiumFor = itemBasePricing(items);
  let policyBasePremium = 0;
  let riskSurcharge = 0;
  items.forEach((item) => {
    const basePremium = basePremiumFor(item.type);
    policyBasePremium += basePremium;
    riskSurcharge += itemRiskSurcharge(item, basePremium);
  });
  const discount = loyaltyDiscount(yearsWithMHPCO, policyBasePremium) + followUpContractDiscount(followUp, policyBasePremium);
  return Math.ceil(withFirstAssessment(policyBasePremium) + riskSurcharge - discount) + processingFee;
};
