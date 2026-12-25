const processingFee = 5;
const initialAssessmentRate = 0.1;
const component = { basePremium: 25, insuranceValue: 250, isComponent: true };
const itemCatalogue = new Map(Object.entries({
  sword: { basePremium: 100, insuranceValue: 1000, isComponent: false },
  amulet: { basePremium: 60, insuranceValue: 600, isComponent: false },
  staff: { basePremium: 80, insuranceValue: 800, isComponent: false },
  potion: { basePremium: 40, insuranceValue: 400, isComponent: false },
  rune: component,
  moonstone: component,
}));

export type Item = { type: string; cursed?: boolean; enchantment?: number };
export type Damage = { itemType: string; amount: number };
export type Policy = { items: Item[]; remainingCap: number };

function catalogueItem(itemType: string) {
  const entry = itemCatalogue.get(itemType);
  if (entry === undefined) throw new Error(`Unknown item type: ${itemType}`);
  return entry;
}

function itemGroupBasePremium(type: string, count: number) {
  const blockSize = 3;
  const blockPremium = 60;
  const { basePremium, isComponent } = catalogueItem(type);
  if (isComponent && count === blockSize) return blockPremium;
  return count * basePremium;
}

function policyBasePremium(items: Item[]) {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return [...counts].reduce((sum, [type, count]) => sum + itemGroupBasePremium(type, count), 0);
}

function initialAssessmentSurcharge(basePremium: number) {
  return basePremium * initialAssessmentRate;
}

function curseSurcharge(items: Item[]) {
  const curseRate = 0.5;
  return items.reduce((sum, item) =>
    sum + (item.cursed ? catalogueItem(item.type).basePremium * curseRate : 0), 0);
}

function highEnchantmentSurcharge(items: Item[]) {
  const highEnchantment = 5;
  const enchantmentRate = 0.3;
  return items.reduce((sum, item) =>
    sum + ((item.enchantment ?? 0) >= highEnchantment ? catalogueItem(item.type).basePremium * enchantmentRate : 0), 0);
}

function loyaltyDiscount(basePremium: number, yearsWithMHPCO: number) {
  const loyaltyYears = 2;
  const loyaltyRate = 0.2;
  return yearsWithMHPCO >= loyaltyYears ? basePremium * loyaltyRate : 0;
}

function followUpContractDiscount(basePremium: number, isFollowUpContract: boolean) {
  const followUpRate = 0.15;
  return isFollowUpContract ? basePremium * followUpRate : 0;
}

function quotePremium(items: Item[], yearsWithMHPCO: number, isFollowUpContract: boolean) {
  const basePremium = policyBasePremium(items);
  const enchantmentSurcharge = highEnchantmentSurcharge(items);
  const discount = loyaltyDiscount(basePremium, yearsWithMHPCO);
  const followUpDiscount = followUpContractDiscount(basePremium, isFollowUpContract);
  return Math.ceil(basePremium + curseSurcharge(items) + enchantmentSurcharge
    + initialAssessmentSurcharge(basePremium) - discount - followUpDiscount + processingFee);
}

const capMultiplier = 2;

function policyCap(items: Item[]) {
  return capMultiplier * items.reduce((sum, { type }) =>
    sum + catalogueItem(type).insuranceValue, 0);
}

export function issuePolicy(items: Item[], yearsWithMHPCO: number, isFollowUpContract: boolean) {
  const premium = quotePremium(items, yearsWithMHPCO, isFollowUpContract);
  const policy: Policy = { items, remainingCap: policyCap(items) };
  return { premium, policy };
}

function reimbursedDamageAmount(amount: number, enchantment: number | undefined) {
  const reducedReimbursementLevel = 8;
  const reducedReimbursementRate = 0.5;
  const reimbursementRate = (enchantment ?? 0) >= reducedReimbursementLevel ? reducedReimbursementRate : 1;
  return amount * reimbursementRate;
}

function damageEventPayout(reimbursedAmount: number) {
  const damageEventDeductible = 100;
  return Math.max(0, reimbursedAmount - damageEventDeductible);
}

function matchDamageToInsuredItem(itemType: string, unmatchedItems: Item[]) {
  const index = unmatchedItems.findIndex(item => item.type === itemType);
  if (index < 0) throw new Error(`No remaining insured item of type: ${itemType}`);
  const [insuredItem] = unmatchedItems.splice(index, 1);
  return insuredItem;
}

function assertNonNegativeDamageAmount(amount: number) {
  if (amount < 0) throw new Error(`Negative damage amount: ${amount}`);
}

function claimPayout(damages: Damage[], items: Item[]) {
  const unmatchedItems = [...items];
  return damages.reduce((payout, damage) => {
    assertNonNegativeDamageAmount(damage.amount);
    const insuredItem = matchDamageToInsuredItem(damage.itemType, unmatchedItems);
    const reimbursedAmount = reimbursedDamageAmount(damage.amount, insuredItem.enchantment);
    return payout + damageEventPayout(reimbursedAmount);
  }, 0);
}

export function settleClaim(policy: Policy, damages: Damage[]) {
  const requestedPayout = claimPayout(damages, policy.items);
  const payout = Math.floor(Math.min(policy.remainingCap, requestedPayout));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
