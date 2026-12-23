import { insuranceValueOf } from "./item-catalog.js";
import type { QuoteItem } from "./quote-pricing.js";

export interface Damage {
  itemType: string;
  amount: number;
}

const DEDUCTIBLE_PER_DAMAGE = 100;
const CAP_MULTIPLIER = 2;
const HIGH_ENCHANTMENT_CLAUSE_LEVEL = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT_RATE = 0.5;
const FULL_REIMBURSEMENT_RATE = 1;

export function processClaim(
  insuredItems: QuoteItem[],
  damages: Damage[],
  capBeforeClaim: number,
): { payout: number; remainingCap: number } {
  const reimbursement = assignDamagesToInsuredItems(insuredItems, damages).reduce(
    (sum, { damage, item }) => sum + damagePayout(damage, item),
    0,
  );
  const payout = Math.min(roundPayoutInMHPCOsFavor(reimbursement), capBeforeClaim);
  return { payout, remainingCap: capBeforeClaim - payout };
}

function roundPayoutInMHPCOsFavor(payout: number): number {
  return Math.floor(payout);
}

export function coverageCap(insuredItems: QuoteItem[]): number {
  return CAP_MULTIPLIER * insuranceSum(insuredItems);
}

function insuranceSum(insuredItems: QuoteItem[]): number {
  return insuredItems.reduce((sum, item) => sum + insuranceValueOf(item.type), 0);
}

interface CoveredDamage {
  damage: Damage;
  item: QuoteItem;
}

function assignDamagesToInsuredItems(insuredItems: QuoteItem[], damages: Damage[]): CoveredDamage[] {
  const unclaimedItems = [...insuredItems];
  return damages.map((damage) => {
    assertReportableDamage(damage);
    return { damage, item: takeDamagedItem(unclaimedItems, damage) };
  });
}

function assertReportableDamage(damage: Damage): void {
  if (damage.amount < 0) {
    throw new Error(`Damage amount must not be negative: ${damage.amount}`);
  }
}

function takeDamagedItem(unclaimedItems: QuoteItem[], damage: Damage): QuoteItem {
  const index = unclaimedItems.findIndex((insured) => insured.type === damage.itemType);
  if (index === -1) {
    throw new Error(`Damaged item is not covered by the policy: ${damage.itemType}`);
  }
  return unclaimedItems.splice(index, 1)[0];
}

function damagePayout(damage: Damage, item: QuoteItem): number {
  return damage.amount * reimbursementRate(item) - DEDUCTIBLE_PER_DAMAGE;
}

function reimbursementRate(item: QuoteItem): number {
  return fallsUnderHighEnchantmentClause(item) ? HIGH_ENCHANTMENT_REIMBURSEMENT_RATE : FULL_REIMBURSEMENT_RATE;
}

function fallsUnderHighEnchantmentClause(item: QuoteItem): boolean {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAUSE_LEVEL;
}
