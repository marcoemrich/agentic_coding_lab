import { insuranceValue } from './catalogue.js';
import type { Damage, Item } from './office.js';

const CAP_MULTIPLIER = 2;
const DEDUCTIBLE = 100;
const LIMITED_REIMBURSEMENT_LEVEL = 8;
const LIMITED_REIMBURSEMENT_RATE = 0.5;

function initialCap(items: Item[]): number {
  return CAP_MULTIPLIER * items.reduce((sum, item) => sum + insuranceValue(item.type), 0);
}

function reimbursementRate(item: Item): number {
  return (item.enchantment ?? 0) >= LIMITED_REIMBURSEMENT_LEVEL ? LIMITED_REIMBURSEMENT_RATE : 1;
}

function validateDamageAmount(damage: Damage) {
  if (damage.amount < 0) throw new Error(`Negative damage amount for ${damage.itemType}`);
}

function damageReimbursement(damage: Damage, item: Item): number {
  return Math.max(0, damage.amount * reimbursementRate(item) - DEDUCTIBLE);
}

function matchDamages(itemsByType: Map<string, Item[]>, damages: Damage[]) {
  const used = new Map<string, number>();
  return damages.map(damage => {
    const index = used.get(damage.itemType) ?? 0;
    used.set(damage.itemType, index + 1);
    const matchingItem = itemsByType.get(damage.itemType)?.[index];
    if (!matchingItem) throw new Error(`No insured item available for damage: ${damage.itemType}`);
    return { damage, matchingItem };
  });
}

function wholeClaimReimbursement(itemsByType: Map<string, Item[]>, damages: Damage[]): number {
  const reimbursement = matchDamages(itemsByType, damages).reduce((sum, { damage, matchingItem }) =>
    sum + damageReimbursement(damage, matchingItem), 0);
  return Math.floor(reimbursement);
}

function insuredItemsByType(items: Item[]): Map<string, Item[]> {
  const byType = new Map<string, Item[]>();
  for (const item of items) {
    const group = byType.get(item.type);
    if (group) group.push(item);
    else byType.set(item.type, [item]);
  }
  return byType;
}

export function openPolicy(items: Item[]) {
  return { itemsByType: insuredItemsByType(items), remainingCap: initialCap(items) };
}

export function settleClaim(policy: ReturnType<typeof openPolicy>, damages: Damage[]) {
  damages.forEach(validateDamageAmount);
  const payout = Math.min(policy.remainingCap, wholeClaimReimbursement(policy.itemsByType, damages));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
