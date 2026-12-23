import { lookup } from './catalogue.js';

export type Item = { type: string; material?: string; enchantment?: number; cursed?: boolean };

const fee = 5;

function unitPrice(type: string, count: number) {
  const blockSize = 3;
  const blockPrice = 60;
  const entry = lookup(type);
  return entry.component && count === blockSize ? blockPrice / blockSize : entry.base;
}

function priceItems(items: Item[]) {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return items.map(item => ({ item, base: unitPrice(item.type, counts.get(item.type)!) }));
}

function enchantmentRate(level = 0) {
  const threshold = 5;
  const surcharge = 0.3;
  return level >= threshold ? surcharge : 0;
}

function itemRiskRate(item: Item) {
  const curse = 0.5;
  return (item.cursed ? curse : 0) + enchantmentRate(item.enchantment);
}

function loyaltyRate(years: number) {
  const minimumYears = 2;
  const discount = 0.2;
  return years >= minimumYears ? discount : 0;
}

function followUpDiscount(followUp: boolean) {
  const discount = 0.15;
  return followUp ? discount : 0;
}

function policyAdjustment(base: number, years: number, followUp: boolean) {
  const assessment = 0.1;
  return base * assessment - base * loyaltyRate(years) - base * followUpDiscount(followUp);
}

export function premium(items: Item[], years = 0, followUp = false) {
  const priced = priceItems(items);
  const base = priced.reduce((sum, entry) => sum + entry.base, 0);
  const risk = priced.reduce((sum, { item, base }) => sum + base * itemRiskRate(item), 0);
  return Math.ceil(base + risk + policyAdjustment(base, years, followUp) + fee);
}
