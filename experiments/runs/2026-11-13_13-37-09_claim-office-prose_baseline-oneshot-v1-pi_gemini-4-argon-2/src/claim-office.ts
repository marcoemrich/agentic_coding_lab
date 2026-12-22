import {
  ClaimResult,
  ClaimStep,
  Customer,
  DamageEntry,
  InsuredItem,
  QuoteResult,
  QuoteStep,
  ScenarioInput,
  ScenarioOutput,
  StepResult,
} from './types.js';

const ITEM_PRICES: Record<string, { value: number; basePremium: number; isComponent: boolean }> = {
  sword: { value: 1000, basePremium: 100, isComponent: false },
  amulet: { value: 600, basePremium: 60, isComponent: false },
  staff: { value: 800, basePremium: 80, isComponent: false },
  potion: { value: 400, basePremium: 40, isComponent: false },
  rune: { value: 250, basePremium: 25, isComponent: true },
  moonstone: { value: 250, basePremium: 25, isComponent: true },
};

const DEFAULT_COMPONENT_PRICE = { value: 250, basePremium: 25, isComponent: true };

const PERCENT_DIVISOR = 100;
const BASE_PERCENT = 100;
const COMPONENT_BUNDLE_SIZE = 3;
const COMPONENT_SINGLE_PREMIUM = 25;
const COMPONENT_BUNDLE_PREMIUM = 60;
const CURSED_SURCHARGE_PERCENT = 50;
const HIGH_ENCHANTMENT_THRESHOLD = 5;
const HIGH_ENCHANTMENT_SURCHARGE_PERCENT = 30;
const LOYALTY_YEARS_THRESHOLD = 2;
const LOYALTY_REMAINING_PERCENT = 80;
const FIRST_CONTRACT_PERCENT = 110;
const SUBSEQUENT_CONTRACT_PERCENT = 85;
const PROCESSING_FEE = 5;

const CLAIM_DEDUCTIBLE = 100;
const POLICY_CAP_MULTIPLIER = 2;
const CLAIM_HIGH_ENCHANTMENT_THRESHOLD = 8;
const CLAIM_HIGH_ENCHANTMENT_DIVISOR = 2;
const FULL_REIMBURSEMENT_DIVISOR = 1;

interface PolicyState {
  items: InsuredItem[];
  remainingCap: number;
}

function getItemSpec(type: string) {
  return ITEM_PRICES[type] ?? DEFAULT_COMPONENT_PRICE;
}

function computeItemSurchargeRatePercent(item: InsuredItem): number {
  let surchargePercent = 0;
  if (item.cursed) {
    surchargePercent += CURSED_SURCHARGE_PERCENT;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD) {
    surchargePercent += HIGH_ENCHANTMENT_SURCHARGE_PERCENT;
  }
  return surchargePercent;
}

function computeComponentGroupSubtotal(items: InsuredItem[]): number {
  const sortedSurcharges = items
    .map((item) => computeItemSurchargeRatePercent(item))
    .sort((a, b) => b - a);
  let total = 0;
  for (let i = 0; i < sortedSurcharges.length; i += COMPONENT_BUNDLE_SIZE) {
    const group = sortedSurcharges.slice(i, i + COMPONENT_BUNDLE_SIZE);
    if (group.length === COMPONENT_BUNDLE_SIZE) {
      const avgSurcharge = group.reduce((sum, val) => sum + val, 0) / COMPONENT_BUNDLE_SIZE;
      total += (COMPONENT_BUNDLE_PREMIUM * (BASE_PERCENT + avgSurcharge)) / PERCENT_DIVISOR;
    } else {
      for (const surcharge of group) {
        total += (COMPONENT_SINGLE_PREMIUM * (BASE_PERCENT + surcharge)) / PERCENT_DIVISOR;
      }
    }
  }
  return total;
}

function computeItemsSubtotal(items: InsuredItem[]): number {
  let subtotal = 0;
  const componentGroups = new Map<string, InsuredItem[]>();

  for (const item of items) {
    const spec = getItemSpec(item.type);
    if (spec.isComponent) {
      const group = componentGroups.get(item.type) ?? [];
      group.push(item);
      componentGroups.set(item.type, group);
    } else {
      const surcharge = computeItemSurchargeRatePercent(item);
      subtotal += (spec.basePremium * (BASE_PERCENT + surcharge)) / PERCENT_DIVISOR;
    }
  }

  for (const group of componentGroups.values()) {
    subtotal += computeComponentGroupSubtotal(group);
  }

  return subtotal;
}

function applyCustomerModifiers(subtotal: number, customer: Customer, isFirstContract: boolean): number {
  let amount = subtotal;
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS_THRESHOLD) {
    amount = (amount * LOYALTY_REMAINING_PERCENT) / PERCENT_DIVISOR;
  }
  const contractPercent = isFirstContract ? FIRST_CONTRACT_PERCENT : SUBSEQUENT_CONTRACT_PERCENT;
  return (amount * contractPercent) / PERCENT_DIVISOR;
}

function computeInsuranceSum(items: InsuredItem[]): number {
  let sum = 0;
  for (const item of items) {
    sum += getItemSpec(item.type).value;
  }
  return sum;
}

function processQuote(
  step: QuoteStep,
  customer: Customer,
  isFirstContract: boolean,
): { result: QuoteResult; policy: PolicyState } {
  const subtotal = computeItemsSubtotal(step.items);
  const modifiedAmount = applyCustomerModifiers(subtotal, customer, isFirstContract);
  const premium = Math.ceil(modifiedAmount + PROCESSING_FEE);
  const insuranceSum = computeInsuranceSum(step.items);

  return {
    result: { premium },
    policy: {
      items: step.items,
      remainingCap: insuranceSum * POLICY_CAP_MULTIPLIER,
    },
  };
}

function getReimbursementDivisor(item: InsuredItem | undefined): number {
  if (!item) {
    return FULL_REIMBURSEMENT_DIVISOR;
  }
  if (item.material?.toLowerCase().includes('dragon')) {
    return FULL_REIMBURSEMENT_DIVISOR;
  }
  if ((item.enchantment ?? 0) >= CLAIM_HIGH_ENCHANTMENT_THRESHOLD) {
    return CLAIM_HIGH_ENCHANTMENT_DIVISOR;
  }
  return FULL_REIMBURSEMENT_DIVISOR;
}

function findMatchingItem(items: InsuredItem[], itemType: string): InsuredItem | undefined {
  return items.find((item) => item.type === itemType);
}

function computeCoveredDamages(damages: DamageEntry[], insuredItems: InsuredItem[]): number {
  let total = 0;
  for (const damage of damages) {
    const item = findMatchingItem(insuredItems, damage.itemType);
    const divisor = getReimbursementDivisor(item);
    total += Math.floor(damage.amount / divisor);
  }
  return total;
}

function processClaim(step: ClaimStep, policy: PolicyState | undefined): ClaimResult {
  if (!policy) {
    return { payout: 0, remainingCap: 0 };
  }
  const coveredDamages = computeCoveredDamages(step.incident.damages, policy.items);
  const afterDeductible = Math.max(0, coveredDamages - CLAIM_DEDUCTIBLE);
  const payout = Math.min(afterDeductible, policy.remainingCap);
  policy.remainingCap -= payout;

  return {
    payout,
    remainingCap: policy.remainingCap,
  };
}

export function runScenario(input: ScenarioInput): ScenarioOutput {
  const policies = new Map<number, PolicyState>();
  const results: StepResult[] = [];
  let quoteCount = 0;

  for (let index = 0; index < input.steps.length; index++) {
    const step = input.steps[index];
    if (step.op === 'quote') {
      const isFirstContract = quoteCount === 0;
      quoteCount += 1;
      const { result, policy } = processQuote(step, input.customer, isFirstContract);
      policies.set(index, policy);
      results.push(result);
    } else {
      const policy = policies.get(step.policy);
      results.push(processClaim(step, policy));
    }
  }

  return { results };
}
