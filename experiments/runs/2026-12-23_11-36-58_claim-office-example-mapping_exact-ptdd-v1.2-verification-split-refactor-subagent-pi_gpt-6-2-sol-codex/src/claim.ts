import type { Item } from "./premium.js";

export type Damage = { itemType: string; amount: number };
const componentValue = 250;
const insuranceValues = new Map(Object.entries({
  sword: 1000, amulet: 600, staff: 800, potion: 400,
  rune: componentValue, moonstone: componentValue,
}));

export const policyPayoutCap = (items: Item[]) => {
  const capMultiplier = 2;
  const insuranceSum = items.reduce((sum, item) => sum + (insuranceValues.get(item.type) ?? 0), 0);
  return insuranceSum * capMultiplier;
};

const damageReimbursement = (item: Item, damageAmount: number) => {
  const highEnchantmentLevel = 8;
  const highEnchantmentRate = 0.5;
  return (item.enchantment ?? 0) >= highEnchantmentLevel
    ? damageAmount * highEnchantmentRate : damageAmount;
};

const takeMatchingInsuredItem = (unmatchedItems: Item[], itemType: string) => {
  const index = unmatchedItems.findIndex(({ type }) => type === itemType);
  if (index < 0) throw new Error(`No remaining insured item of type: ${itemType}`);
  return unmatchedItems.splice(index, 1)[0];
};

const assertNonNegativeDamageAmount = (itemType: string, amount: number) => {
  if (amount < 0) throw new Error(`Negative damage amount for ${itemType}: ${amount}`);
};

const matchDamagesToInsuredItems = (items: Item[], damages: Damage[]) => {
  const unmatchedItems = [...items];
  return damages.map(({ itemType, amount }) => {
    assertNonNegativeDamageAmount(itemType, amount);
    return { item: takeMatchingInsuredItem(unmatchedItems, itemType), amount };
  });
};

const applyDamageEventDeductible = (reimbursableAmount: number) => {
  const deductible = 100;
  return Math.max(0, reimbursableAmount - deductible);
};

const payoutAfterPerItemDeductibles = (insuredDamages: ReturnType<typeof matchDamagesToInsuredItems>) =>
  insuredDamages.reduce((sum, { item, amount }) =>
    sum + applyDamageEventDeductible(damageReimbursement(item, amount)), 0);

const applyRemainingCap = (remainingCap: number, requestedPayout: number) => {
  const payout = Math.min(remainingCap, requestedPayout);
  return { payout, remainingCap: remainingCap - payout };
};

export const settleClaim = (items: Item[], damages: Damage[], remainingCap: number) => {
  const insuredDamages = matchDamagesToInsuredItems(items, damages);
  return applyRemainingCap(remainingCap, Math.floor(payoutAfterPerItemDeductibles(insuredDamages)));
};
