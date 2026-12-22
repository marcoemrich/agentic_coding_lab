// MHPCO — Most Honorable Privileged Claims Office for Magical Risks
// and Cursed Items: policy quoting and claim processing.
//
// All monetary math is done in exact integer per-mille (thousandths)
// arithmetic so that "round to whole G in the MHPCO's favor" is a true
// ceiling of the exact decimal amount, free of binary float drift.

export interface Customer {
  yearsWithMHPCO: number;
}

export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

export interface Policy {
  items: Item[];
  remainingCap: number;
}

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export type Result = QuoteResult | ClaimResult;

interface MainItemPricing {
  value: number;
  basePremium: number;
}

const THOU = 1000;

const MAIN_ITEM_PRICING: Record<string, MainItemPricing> = {
  sword: { value: 1000, basePremium: 100 },
  amulet: { value: 600, basePremium: 60 },
  staff: { value: 800, basePremium: 80 },
  potion: { value: 400, basePremium: 40 },
};

const COMPONENT_BASE_VALUE = 250;
const COMPONENT_BASE_PREMIUM = 25;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_BASE_PREMIUM = 60;
// A block of 3 alike components is offered at a special base premium of
// 60 G, i.e. 20 G per component within the block.
const COMPONENT_BLOCK_UNIT_PREMIUM =
  COMPONENT_BLOCK_BASE_PREMIUM / COMPONENT_BLOCK_SIZE;

const BASE_MILLE = THOU;
const CURSED_SURCHARGE_MILLE = 500;
const ENCHANTMENT_SURCHARGE_MILLE = 300;
const ENCHANTMENT_SURCHARGE_MIN_LEVEL = 5;
const LOYALTY_REMAINDER_MILLE = 800; // 20 % discount
const LOYALTY_MIN_YEARS = 2;
const FIRST_POLICY_MILLE = 1100; // 10 % initial assessment surcharge
const LATER_POLICY_MILLE = 850; // 15 % discount after the first contract
const PROCESSING_FEE = 5;

const DEDUCTIBLE_PER_EVENT = 100;
const HIGH_ENCHANTMENT_MIN_LEVEL = 8;
const HIGH_ENCHANTMENT_REIMBURSE_MILLE = 500;
const FULL_REIMBURSE_MILLE = THOU;
const CAP_TIMES_INSURANCE_SUM = 2;

function enchantmentLevel(item: Item): number {
  return item.enchantment ?? 0;
}

function isMainItem(type: string): boolean {
  return type in MAIN_ITEM_PRICING;
}

function insuranceValue(item: Item): number {
  return isMainItem(item.type) ? MAIN_ITEM_PRICING[item.type].value : COMPONENT_BASE_VALUE;
}

export function totalInsuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + insuranceValue(item), 0);
}

function ceilDiv(numerator: number, denominator: number): number {
  return Math.ceil(numerator / denominator);
}

function floorDiv(numerator: number, denominator: number): number {
  return Math.floor(numerator / denominator);
}

function riskFactorMille(item: Item): number {
  let factor = BASE_MILLE;
  if (item.cursed) {
    factor += CURSED_SURCHARGE_MILLE;
  }
  if (enchantmentLevel(item) >= ENCHANTMENT_SURCHARGE_MIN_LEVEL) {
    factor += ENCHANTMENT_SURCHARGE_MILLE;
  }
  return factor;
}

function componentTotalsByType(items: Item[]): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const item of items) {
    if (!isMainItem(item.type)) {
      totals[item.type] = (totals[item.type] ?? 0) + 1;
    }
  }
  return totals;
}

/**
 * Base premium per item before risk surcharges. Components of the same
 * type are consumed into special 3-blocks first, which enjoy the reduced
 * block unit premium; the remainder is priced at the single-component rate.
 */
function itemBasePremiums(items: Item[]): number[] {
  const totals = componentTotalsByType(items);
  const seen: Record<string, number> = {};
  return items.map((item) => {
    if (isMainItem(item.type)) {
      return MAIN_ITEM_PRICING[item.type].basePremium;
    }
    seen[item.type] = (seen[item.type] ?? 0) + 1;
    const blockSlots =
      Math.floor(totals[item.type] / COMPONENT_BLOCK_SIZE) * COMPONENT_BLOCK_SIZE;
    return seen[item.type] <= blockSlots ? COMPONENT_BLOCK_UNIT_PREMIUM : COMPONENT_BASE_PREMIUM;
  });
}

/**
 * Per-item premium after risk surcharges, rounded to whole G in the
 * MHPCO's favor (rounded up).
 */
function itemPremiums(items: Item[]): number[] {
  const bases = itemBasePremiums(items);
  return bases.map((base, index) =>
    ceilDiv(base * riskFactorMille(items[index]), THOU),
  );
}

/**
 * Contract-level factor as numerator/denominator in per-mille terms:
 * first contract +10 %, later contracts -15 %, plus -20 % loyalty
 * for long-standing customers (factors compose multiplicatively).
 */
function contractFactorParts(customer: Customer, contractIndex: number): [number, number] {
  const first = contractIndex === 0 ? FIRST_POLICY_MILLE : LATER_POLICY_MILLE;
  if (customer.yearsWithMHPCO >= LOYALTY_MIN_YEARS) {
    return [first * LOYALTY_REMAINDER_MILLE, THOU * THOU];
  }
  return [first, THOU];
}

export function quotePremium(items: Item[], customer: Customer, contractIndex: number): number {
  const baseTotal = itemPremiums(items).reduce((sum, premium) => sum + premium, 0);
  const [numerator, denominator] = contractFactorParts(customer, contractIndex);
  return ceilDiv(baseTotal * numerator, denominator) + PROCESSING_FEE;
}

export function createPolicy(items: Item[]): Policy {
  const cap = totalInsuranceSum(items) * CAP_TIMES_INSURANCE_SUM;
  return { items, remainingCap: cap };
}

function reimbursementMille(policy: Policy, itemType: string): number {
  const item = policy.items.find((candidate) => candidate.type === itemType);
  if (!item) {
    return FULL_REIMBURSE_MILLE;
  }
  // Dragon material is fully reimbursed, even at high enchantment levels.
  if (item.material === 'dragon') {
    return FULL_REIMBURSE_MILLE;
  }
  if (enchantmentLevel(item) >= HIGH_ENCHANTMENT_MIN_LEVEL) {
    return HIGH_ENCHANTMENT_REIMBURSE_MILLE;
  }
  return FULL_REIMBURSE_MILLE;
}

function incidentReimbursement(policy: Policy, incident: Incident): number {
  return incident.damages.reduce(
    (sum, damage) =>
      sum + floorDiv(damage.amount * reimbursementMille(policy, damage.itemType), THOU),
    0,
  );
}

export function processClaim(policy: Policy, incident: Incident): ClaimResult {
  const gross = incidentReimbursement(policy, incident);
  const afterDeductible = Math.max(0, gross - DEDUCTIBLE_PER_EVENT);
  const payout = Math.min(afterDeductible, policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function runScenario(customer: Customer, steps: Step[]): Result[] {
  const policies: (Policy | undefined)[] = [];
  let contractIndex = 0;
  return steps.map((step, index) => {
    if (step.op === 'quote') {
      const premium = quotePremium(step.items, customer, contractIndex);
      contractIndex += 1;
      policies[index] = createPolicy(step.items);
      return { premium };
    }
    const policy = policies[step.policy];
    if (!policy) {
      throw new Error(`claim refers to unknown policy at step ${step.policy}`);
    }
    return processClaim(policy, step.incident);
  });
}
