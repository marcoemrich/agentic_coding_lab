import { catalogueEntry, isComponent } from "./catalogue.js";
import type { Item } from "./item.js";
import { percentOf } from "./percentage.js";
import { riskSurcharge } from "./risk.js";
import { roundPremium } from "./rounding.js";

const PROCESSING_FEE = 5;
const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT_PERCENT = 20;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

export interface ContractHistory {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

export function quotePremium(items: Item[], history: ContractHistory): number {
  const policyBase = policyBasePremium(items);
  const riskSurcharges = items.reduce((sum, item) => sum + riskSurcharge(item), 0);
  const policyWideModifiers = percentOf(policyBase, policyWidePercent(history));
  return roundPremium(policyBase + riskSurcharges + policyWideModifiers + PROCESSING_FEE);
}

function policyWidePercent(history: ContractHistory): number {
  const loyaltyDiscount = history.yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT_PERCENT : 0;
  const followUpDiscount = history.isFollowUp ? FOLLOW_UP_DISCOUNT_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyaltyDiscount - followUpDiscount;
}

function policyBasePremium(items: Item[]): number {
  const types = [...new Set(items.map((item) => item.type))];
  return types
    .map((type) => alikeItemsPremium(type, items.filter((item) => item.type === type).length))
    .reduce((sum, premium) => sum + premium, 0);
}

function alikeItemsPremium(type: string, count: number): number {
  const isBuildingBlock = isComponent(type) && count === BLOCK_SIZE;
  return isBuildingBlock ? BLOCK_PREMIUM : count * catalogueEntry(type).basePremium;
}
