import type {
  ClaimResult,
  ClaimStep,
  Customer,
  Damage,
  QuoteItem,
  QuoteResult,
  Scenario,
  ScenarioResult,
  StepResult,
} from './types.js';

interface MainItemPrice {
  value: number;
  premium: number;
}

const MAIN_ITEMS: Record<string, MainItemPrice> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
};

const COMPONENT_VALUE = 250;
const COMPONENT_PREMIUM = 25;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;

const CURSED_SURCHARGE = 1.5;
const HIGH_ENCHANTMENT_SURCHARGE = 1.3;
const HIGH_ENCHANTMENT_LEVEL = 5;

const LOYALTY_MIN_YEARS = 2;
const LOYALTY_DISCOUNT = 0.8;
const FIRST_INSURANCE_SURCHARGE = 1.1;
const SUBSEQUENT_INSURANCE_DISCOUNT = 0.85;
const PROCESSING_FEE = 5;

const CLAIM_DEDUCTIBLE = 100;
const POLICY_CAP_MULTIPLIER = 2;
const HIGH_CLAIM_ENCHANTMENT_LEVEL = 8;
const HIGH_CLAIM_REIMBURSEMENT = 0.5;

// The percentages involved are decimal fractions, so a value that should be an
// integer can end up a few ulps above it in binary floating point (80 * 1.1 is
// 88.00000000000001, for example). These helpers remove that noise before
// rounding in the office's favour.
const ROUNDING_EPSILON = 1e-9;

function ceilMoney(value: number): number {
  return Math.ceil(value - ROUNDING_EPSILON);
}

function floorMoney(value: number): number {
  return Math.floor(value + ROUNDING_EPSILON);
}

function normalizedType(type: string): string {
  return String(type).toLowerCase();
}

function isMainItem(type: string): boolean {
  return Object.prototype.hasOwnProperty.call(MAIN_ITEMS, normalizedType(type));
}

function itemInsuranceValue(item: QuoteItem): number {
  const price = MAIN_ITEMS[normalizedType(item.type)];
  return price ? price.value : COMPONENT_VALUE;
}

function itemRiskMultiplier(item: QuoteItem): number {
  let multiplier = 1;
  if (item.cursed === true) multiplier *= CURSED_SURCHARGE;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) {
    multiplier *= HIGH_ENCHANTMENT_SURCHARGE;
  }
  return multiplier;
}

function riskAdjustedPremium(basePremium: number, item: QuoteItem): number {
  return basePremium * itemRiskMultiplier(item);
}

function mainItemPremium(item: QuoteItem): number {
  const price = MAIN_ITEMS[normalizedType(item.type)];
  const base = price ? price.premium : COMPONENT_PREMIUM;
  return riskAdjustedPremium(base, item);
}

/**
 * Components are grouped into blocks of three alike components. Three alike
 * components have a combined base premium of 60 G instead of 3 x 25 G. The
 * special base is shared between the members of the block so individual risk
 * surcharges can still be applied to the component that carries them.
 */
function componentGroupPremium(items: QuoteItem[]): number {
  let premium = 0;

  for (let start = 0; start < items.length; start += COMPONENT_BLOCK_SIZE) {
    const block = items.slice(start, start + COMPONENT_BLOCK_SIZE);
    const blockBase =
      block.length === COMPONENT_BLOCK_SIZE
        ? COMPONENT_BLOCK_PREMIUM
        : block.length * COMPONENT_PREMIUM;
    const share = blockBase / block.length;
    premium += block.reduce(
      (sum, item) => sum + riskAdjustedPremium(share, item),
      0,
    );
  }

  return premium;
}

function basePremiumForItems(items: QuoteItem[]): number {
  let premium = 0;
  const componentGroups = new Map<string, QuoteItem[]>();

  for (const item of items) {
    if (isMainItem(item.type)) {
      premium += mainItemPremium(item);
      continue;
    }

    const key = normalizedType(item.type);
    const group = componentGroups.get(key);
    if (group) group.push(item);
    else componentGroups.set(key, [item]);
  }

  for (const group of componentGroups.values()) {
    premium += componentGroupPremium(group);
  }

  return premium;
}

export function quotePremium(
  customer: Customer,
  items: QuoteItem[],
  isFirstInsurance: boolean,
): number {
  let premium = basePremiumForItems(items);

  if (customer.yearsWithMHPCO >= LOYALTY_MIN_YEARS) {
    premium *= LOYALTY_DISCOUNT;
  }
  premium *= isFirstInsurance
    ? FIRST_INSURANCE_SURCHARGE
    : SUBSEQUENT_INSURANCE_DISCOUNT;
  premium += PROCESSING_FEE;

  return ceilMoney(premium);
}

interface PolicyState {
  items: QuoteItem[];
  insuranceSum: number;
  cap: number;
  paid: number;
}

function makePolicy(items: QuoteItem[]): PolicyState {
  const insuranceSum = items.reduce(
    (sum, item) => sum + itemInsuranceValue(item),
    0,
  );
  return {
    items: items.map((item) => ({ ...item })),
    insuranceSum,
    cap: insuranceSum * POLICY_CAP_MULTIPLIER,
    paid: 0,
  };
}

function isDragonMaterial(item: QuoteItem): boolean {
  return String(item.material ?? '')
    .toLowerCase()
    .includes('dragon');
}

function reimbursementMultiplier(item: QuoteItem | undefined): number {
  if (!item) return 1;
  if (isDragonMaterial(item)) return 1;
  if ((item.enchantment ?? 0) >= HIGH_CLAIM_ENCHANTMENT_LEVEL) {
    return HIGH_CLAIM_REIMBURSEMENT;
  }
  return 1;
}

function findInsuredItem(
  policy: PolicyState,
  damagedItemType: string,
): QuoteItem | undefined {
  const wanted = normalizedType(damagedItemType);
  return policy.items.find((item) => normalizedType(item.type) === wanted);
}

function coveredDamage(policy: PolicyState, damages: Damage[]): number {
  return damages.reduce((sum, damage) => {
    const insuredItem = findInsuredItem(policy, damage.itemType);
    return sum + damage.amount * reimbursementMultiplier(insuredItem);
  }, 0);
}

function processClaim(policy: PolicyState | undefined, step: ClaimStep): ClaimResult {
  if (!policy) return { payout: 0, remainingCap: 0 };

  const covered = coveredDamage(policy, step.incident.damages);
  const afterDeductible = Math.max(0, covered - CLAIM_DEDUCTIBLE);
  const claimable = Math.max(0, floorMoney(afterDeductible));
  const remainingBeforeClaim = Math.max(0, policy.cap - policy.paid);
  const payout = Math.min(claimable, remainingBeforeClaim);

  policy.paid += payout;

  return {
    payout,
    remainingCap: policy.cap - policy.paid,
  };
}

export function processScenario(scenario: Scenario): ScenarioResult {
  const results: StepResult[] = [];
  const policiesByStep = new Map<number, PolicyState>();
  let quoteCount = 0;

  scenario.steps.forEach((step, index) => {
    if (step.op === 'quote') {
      const premium = quotePremium(scenario.customer, step.items, quoteCount === 0);
      policiesByStep.set(index, makePolicy(step.items));
      quoteCount += 1;
      const result: QuoteResult = { premium };
      results.push(result);
      return;
    }

    const result = processClaim(policiesByStep.get(step.policy), step);
    results.push(result);
  });

  return { results };
}
