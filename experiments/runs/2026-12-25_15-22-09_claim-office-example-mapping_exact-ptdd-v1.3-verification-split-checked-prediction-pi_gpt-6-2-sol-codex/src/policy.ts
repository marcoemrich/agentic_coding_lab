import { catalogueEntry, type Item } from './catalogue.js';

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Policy {
  items: Item[];
  remainingCap: number;
}

const REDUCED_REIMBURSEMENT_ENCHANTMENT = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT_RATE = 0.5;
const DEDUCTIBLE = 100;
const CAP_MULTIPLIER = 2;

export function initialCap(items: Item[]) {
  const insuredValue = items.reduce((sum, item) => sum + catalogueEntry(item.type).insuranceValue, 0);
  return CAP_MULTIPLIER * insuredValue;
}

function afterDeductible(reimbursableAmount: number) {
  return Math.max(0, reimbursableAmount - DEDUCTIBLE);
}

function reimbursableDamage(amount: number, item: Item) {
  return (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_ENCHANTMENT
    ? amount * HIGH_ENCHANTMENT_REIMBURSEMENT_RATE
    : amount;
}

function roundPayoutInOfficeFavor(payout: number) {
  return Math.floor(payout);
}

function matchCoveredItems(items: Item[], damages: Damage[]) {
  const availableByType = new Map<string, Item[]>();
  // Fill each stack in reverse so damage entries match items in quote order.
  for (let index = items.length - 1; index >= 0; index--) {
    const item = items[index];
    const available = availableByType.get(item.type) ?? [];
    available.push(item);
    availableByType.set(item.type, available);
  }
  return damages.map(({ itemType, amount }) => {
    const item = availableByType.get(itemType)?.pop();
    if (!item) throw new Error(`Damage exceeds insured items of type: ${itemType}`);
    return { item, amount };
  });
}

function validateDamageAmounts(damages: Damage[]) {
  for (const { amount } of damages) {
    if (amount < 0) throw new Error(`Negative damage amount: ${amount}`);
  }
}

export function settleClaim(policy: Policy, damages: Damage[]) {
  validateDamageAmounts(damages);
  const coveredDamages = matchCoveredItems(policy.items, damages);
  const desired = coveredDamages.reduce((sum, { amount, item }) =>
    sum + afterDeductible(reimbursableDamage(amount, item)), 0);
  const payout = roundPayoutInOfficeFavor(Math.min(policy.remainingCap, desired));
  return { payout, remainingCap: policy.remainingCap - payout };
}
