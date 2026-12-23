export type Damage = {itemType: string; amount: number};
export type InsuredItem = {type: string; enchantment?: number};

const perItemDeductible = 100;
const payoutCapMultiple = 2;
const insuranceValues = {
  sword: 1000,
  amulet: 600,
  staff: 800,
  potion: 400,
  rune: 250,
  moonstone: 250,
};

export function policyCap(items: {type: string}[]): number {
  return payoutCapMultiple * items.reduce((sum, item) =>
    sum + (insuranceValues[item.type as keyof typeof insuranceValues] ?? 0), 0);
}

function damageAfterDeductible(amount: number): number {
  return Math.max(0, amount - perItemDeductible);
}

const reducedReimbursementLevel = 8;
const reducedReimbursementRate = 0.5;

function requireNonNegativeDamage(amount: number): void {
  if (amount < 0) throw new Error(`Damage amount cannot be negative: ${amount}`);
}

function reimbursedDamage(amount: number, item: InsuredItem): number {
  return (item.enchantment ?? 0) >= reducedReimbursementLevel ? amount * reducedReimbursementRate : amount;
}

function requireMatchingInsuredItem(availableItems: InsuredItem[], itemType: string): InsuredItem {
  const index = availableItems.findIndex(item => item.type === itemType);
  if (index < 0) throw new Error(`No insured item available for damage type: ${itemType}`);
  return availableItems.splice(index, 1)[0];
}

function reimbursableClaimAmount(items: InsuredItem[], damages: Damage[]): number {
  const availableItems = [...items];
  return damages.reduce((sum, damage) => {
    const item = requireMatchingInsuredItem(availableItems, damage.itemType);
    requireNonNegativeDamage(damage.amount);
    return sum + damageAfterDeductible(reimbursedDamage(damage.amount, item));
  }, 0);
}

function roundFinalPayout(amount: number): number {
  return Math.floor(amount);
}

export function settleClaim(cap: number, items: InsuredItem[], damages: Damage[]) {
  const cappedPayout = Math.min(cap, reimbursableClaimAmount(items, damages));
  const payout = roundFinalPayout(cappedPayout);
  return { payout, remainingCap: cap - payout };
}

export function openPolicy(items: InsuredItem[]) {
  let remainingCap = policyCap(items);
  return {
    claim(damages: Damage[]) {
      const settlement = settleClaim(remainingCap, items, damages);
      remainingCap = settlement.remainingCap;
      return settlement;
    },
  };
}
