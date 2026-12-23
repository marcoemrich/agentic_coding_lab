import type { ClaimResult, ClaimStep, Damage, QuoteItem } from "./claimOffice.js";
import { enchantmentLevel, itemTerms } from "./itemCatalog.js";
import { roundPayoutInMHPCOFavor } from "./mhpcoRounding.js";

const CAP_MULTIPLIER = 2;
const DEDUCTIBLE_PER_DAMAGE = 100;

function insuranceSum(items: QuoteItem[]): number {
  return items.reduce((sum, item) => sum + itemTerms(item).insuranceValue, 0);
}

/** The total payout per policy is capped at twice the insurance sum. */
export function payoutCap(items: QuoteItem[]): number {
  return insuranceSum(items) * CAP_MULTIPLIER;
}

const HIGH_ENCHANTMENT_CLAUSE_LEVEL = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT_RATE = 0.5;

function reimbursementRate(item: QuoteItem): number {
  return enchantmentLevel(item) >= HIGH_ENCHANTMENT_CLAUSE_LEVEL ? HIGH_ENCHANTMENT_REIMBURSEMENT_RATE : 1;
}

interface InsuredDamage {
  damage: Damage;
  item: QuoteItem;
}

/** A reported damage amount must not be negative. */
function ensureValidDamage(damage: Damage): void {
  if (damage.amount < 0) {
    throw new Error(`Damage amount must not be negative: ${damage.amount}`);
  }
}

/**
 * Each damage concerns a separate insured item of its item type; a claim with a damage
 * that no remaining insured item covers is rejected as a whole.
 */
function assignDamagesToInsuredItems(damages: Damage[], policyItems: QuoteItem[]): InsuredDamage[] {
  const unclaimedItems = [...policyItems];
  return damages.map((damage) => {
    ensureValidDamage(damage);
    const index = unclaimedItems.findIndex((insured) => insured.type === damage.itemType);
    if (index === -1) {
      throw new Error(`Damaged item is not covered by the policy: ${damage.itemType}`);
    }
    const [item] = unclaimedItems.splice(index, 1);
    return { damage, item };
  });
}

/** The reimbursement clause applies first, then the deductible, once per damage event. */
function damagePayout({ damage, item }: InsuredDamage): number {
  return damage.amount * reimbursementRate(item) - DEDUCTIBLE_PER_DAMAGE;
}

/** An incident pays the sum of its individual damage payouts. */
function incidentPayout(damages: Damage[], policyItems: QuoteItem[]): number {
  return assignDamagesToInsuredItems(damages, policyItems).reduce(
    (sum, insuredDamage) => sum + damagePayout(insuredDamage),
    0,
  );
}

/** A claim's payout is reduced to whatever remains of the policy's cap. */
export function processClaim(claim: ClaimStep, policyItems: QuoteItem[], remainingCap: number): ClaimResult {
  const payout = Math.min(roundPayoutInMHPCOFavor(incidentPayout(claim.incident.damages, policyItems)), remainingCap);
  return { payout, remainingCap: remainingCap - payout };
}

