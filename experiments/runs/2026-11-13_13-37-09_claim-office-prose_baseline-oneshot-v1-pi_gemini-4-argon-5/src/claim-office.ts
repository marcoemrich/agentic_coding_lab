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

const SWORD_VALUE = 1000;
const SWORD_PREMIUM = 100;
const AMULET_VALUE = 600;
const AMULET_PREMIUM = 60;
const STAFF_VALUE = 800;
const STAFF_PREMIUM = 80;
const POTION_VALUE = 400;
const POTION_PREMIUM = 40;
const COMPONENT_VALUE = 250;
const COMPONENT_PREMIUM = 25;

const COMPONENT_BUNDLE_SIZE = 3;
const COMPONENT_BUNDLE_PREMIUM = 60;

const CURSED_SURCHARGE_RATE = 0.5;
const HIGH_ENCHANTMENT_QUOTE_THRESHOLD = 5;
const HIGH_ENCHANTMENT_SURCHARGE_RATE = 0.3;

const LOYALTY_YEARS_THRESHOLD = 2;
const LOYALTY_DISCOUNT_RATE = 0.2;
const FIRST_CONTRACT_SURCHARGE_RATE = 0.1;
const SUBSEQUENT_CONTRACT_DISCOUNT_RATE = 0.15;
const PROCESSING_FEE = 5;

const CLAIM_DEDUCTIBLE = 100;
const POLICY_CAP_MULTIPLIER = 2;
const HIGH_ENCHANTMENT_CLAIM_THRESHOLD = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT_RATE = 0.5;
const DRAGON_REIMBURSEMENT_RATE = 1;
const NORMAL_REIMBURSEMENT_RATE = 1;
const FLOATING_POINT_EPSILON = 1e-9;

function roundUpInMhpcoFavor(amount: number): number {
  return Math.ceil(amount - FLOATING_POINT_EPSILON);
}

function roundDownInMhpcoFavor(amount: number): number {
  return Math.floor(amount + FLOATING_POINT_EPSILON);
}

interface ItemPriceInfo {
  value: number;
  basePremium: number;
  isComponent: boolean;
}

const ITEM_CATALOG: Record<string, ItemPriceInfo> = {
  sword: { value: SWORD_VALUE, basePremium: SWORD_PREMIUM, isComponent: false },
  amulet: { value: AMULET_VALUE, basePremium: AMULET_PREMIUM, isComponent: false },
  staff: { value: STAFF_VALUE, basePremium: STAFF_PREMIUM, isComponent: false },
  potion: { value: POTION_VALUE, basePremium: POTION_PREMIUM, isComponent: false },
  rune: { value: COMPONENT_VALUE, basePremium: COMPONENT_PREMIUM, isComponent: true },
  moonstone: { value: COMPONENT_VALUE, basePremium: COMPONENT_PREMIUM, isComponent: true },
};

const DEFAULT_COMPONENT_INFO: ItemPriceInfo = {
  value: COMPONENT_VALUE,
  basePremium: COMPONENT_PREMIUM,
  isComponent: true,
};

interface PolicyState {
  items: InsuredItem[];
  remainingCap: number;
}

function getItemInfo(type: string): ItemPriceInfo {
  return ITEM_CATALOG[type] ?? DEFAULT_COMPONENT_INFO;
}

function isHighlyEnchantedForQuote(item: InsuredItem): boolean {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_QUOTE_THRESHOLD;
}

function computeItemRiskSurcharge(item: InsuredItem, effectiveBase: number): number {
  let surcharge = 0;
  if (item.cursed) {
    surcharge += effectiveBase * CURSED_SURCHARGE_RATE;
  }
  if (isHighlyEnchantedForQuote(item)) {
    surcharge += effectiveBase * HIGH_ENCHANTMENT_SURCHARGE_RATE;
  }
  return surcharge;
}

function computeComponentGroupPremium(items: InsuredItem[]): number {
  const count = items.length;
  const bundles = Math.floor(count / COMPONENT_BUNDLE_SIZE);
  const remainder = count % COMPONENT_BUNDLE_SIZE;
  const baseTotal = bundles * COMPONENT_BUNDLE_PREMIUM + remainder * COMPONENT_PREMIUM;
  const bundledCount = bundles * COMPONENT_BUNDLE_SIZE;
  const bundledUnitBase = COMPONENT_BUNDLE_PREMIUM / COMPONENT_BUNDLE_SIZE;

  const surcharges = items.reduce((sum, item, idx) => {
    const unitBase = idx < bundledCount ? bundledUnitBase : COMPONENT_PREMIUM;
    return sum + computeItemRiskSurcharge(item, unitBase);
  }, 0);

  return baseTotal + surcharges;
}

function computeItemsSubtotal(items: InsuredItem[]): number {
  const componentGroups = new Map<string, InsuredItem[]>();
  let mainItemsTotal = 0;

  for (const item of items) {
    const info = getItemInfo(item.type);
    if (info.isComponent) {
      const group = componentGroups.get(item.type) ?? [];
      group.push(item);
      componentGroups.set(item.type, group);
    } else {
      mainItemsTotal += info.basePremium + computeItemRiskSurcharge(item, info.basePremium);
    }
  }

  let componentsTotal = 0;
  for (const group of componentGroups.values()) {
    componentsTotal += computeComponentGroupPremium(group);
  }

  return mainItemsTotal + componentsTotal;
}

function applyCustomerModifiers(subtotal: number, customer: Customer, isFirstContract: boolean): number {
  const afterLoyalty =
    customer.yearsWithMHPCO >= LOYALTY_YEARS_THRESHOLD
      ? subtotal * (1 - LOYALTY_DISCOUNT_RATE)
      : subtotal;

  const contractMultiplier = isFirstContract
    ? 1 + FIRST_CONTRACT_SURCHARGE_RATE
    : 1 - SUBSEQUENT_CONTRACT_DISCOUNT_RATE;

  return afterLoyalty * contractMultiplier;
}

function computeInsuranceSum(items: InsuredItem[]): number {
  return items.reduce((sum, item) => sum + getItemInfo(item.type).value, 0);
}

function isDragonMaterial(item?: InsuredItem): boolean {
  return Boolean(item?.material?.toLowerCase().includes('dragon'));
}

function isHighlyEnchantedForClaim(item?: InsuredItem): boolean {
  return (item?.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAIM_THRESHOLD;
}

function getReimbursementRate(item?: InsuredItem): number {
  if (isDragonMaterial(item)) {
    return DRAGON_REIMBURSEMENT_RATE;
  }
  if (isHighlyEnchantedForClaim(item)) {
    return HIGH_ENCHANTMENT_REIMBURSEMENT_RATE;
  }
  return NORMAL_REIMBURSEMENT_RATE;
}

function findMatchingItem(policyItems: InsuredItem[], itemType: string): InsuredItem | undefined {
  return policyItems.find((item) => item.type === itemType);
}

function computeCoveredDamages(policyItems: InsuredItem[], damages: DamageEntry[]): number {
  const totalReimbursable = damages.reduce((sum, damage) => {
    const item = findMatchingItem(policyItems, damage.itemType);
    const rate = getReimbursementRate(item);
    return sum + roundDownInMhpcoFavor(damage.amount * rate);
  }, 0);

  return roundDownInMhpcoFavor(totalReimbursable);
}

function processQuote(
  step: QuoteStep,
  customer: Customer,
  isFirstContract: boolean
): { result: QuoteResult; policy: PolicyState } {
  const subtotal = computeItemsSubtotal(step.items);
  const modified = applyCustomerModifiers(subtotal, customer, isFirstContract);
  const premium = roundUpInMhpcoFavor(modified) + PROCESSING_FEE;
  const insuranceSum = computeInsuranceSum(step.items);

  return {
    result: { premium },
    policy: {
      items: step.items,
      remainingCap: insuranceSum * POLICY_CAP_MULTIPLIER,
    },
  };
}

function processClaim(step: ClaimStep, policies: Map<number, PolicyState>): ClaimResult {
  const policy = policies.get(step.policy);
  if (!policy) {
    throw new Error(`Policy at step ${step.policy} not found`);
  }

  const coveredDamage = computeCoveredDamages(policy.items, step.incident.damages);
  const afterDeductible = Math.max(0, coveredDamage - CLAIM_DEDUCTIBLE);
  const payout = Math.min(afterDeductible, policy.remainingCap);
  policy.remainingCap -= payout;

  return {
    payout,
    remainingCap: policy.remainingCap,
  };
}

export function executeScenario(input: ScenarioInput): ScenarioOutput {
  const policies = new Map<number, PolicyState>();
  let quoteCount = 0;

  const results: StepResult[] = input.steps.map((step, index) => {
    if (step.op === 'quote') {
      const isFirstContract = quoteCount === 0;
      quoteCount += 1;
      const { result, policy } = processQuote(step, input.customer, isFirstContract);
      policies.set(index, policy);
      return result;
    }
    return processClaim(step, policies);
  });

  return { results };
}
