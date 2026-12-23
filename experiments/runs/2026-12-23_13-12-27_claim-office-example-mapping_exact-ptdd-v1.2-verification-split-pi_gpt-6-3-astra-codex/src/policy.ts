import { lookup } from './catalogue.js';
import type { Item } from './office.js';

export type Damage = { itemType: string; amount: number };

function coverageRate(level = 0) {
  const threshold = 8;
  const reduced = 0.5;
  return level >= threshold ? reduced : 1;
}

function reimbursement(amount: number, level?: number) {
  const deductible = 100;
  const covered = amount * coverageRate(level);
  return Math.max(0, covered - deductible);
}

function initialCap(items: Item[]) {
  const multiplier = 2;
  return multiplier * items.reduce((sum, { type }) => sum + lookup(type).value, 0);
}

function incidentMatcher(items: Item[]) {
  const available = new Map<string, Item[]>();
  for (const item of [...items].reverse()) {
    const copies = available.get(item.type) ?? [];
    copies.push(item);
    available.set(item.type, copies);
  }
  return (type: string) => {
    const item = available.get(type)?.pop();
    if (!item) throw new Error(`Not insured: ${type}`);
    return item;
  };
}

function validatedAmount({ amount }: Damage) {
  if (amount < 0) throw new Error('Negative damage amount');
  return amount;
}

function incidentTotal(items: Item[], damages: Damage[]) {
  const match = incidentMatcher(items);
  return damages.reduce((sum, damage) => {
    const amount = validatedAmount(damage);
    const item = match(damage.itemType);
    return sum + reimbursement(amount, item.enchantment);
  }, 0);
}

export function issuePolicy(items: Item[]) {
  let remainingCap = initialCap(items);
  return {
    claim(damages: Damage[]) {
      const payout = Math.min(remainingCap, Math.floor(incidentTotal(items, damages)));
      remainingCap -= payout;
      return { payout, remainingCap };
    },
  };
}
