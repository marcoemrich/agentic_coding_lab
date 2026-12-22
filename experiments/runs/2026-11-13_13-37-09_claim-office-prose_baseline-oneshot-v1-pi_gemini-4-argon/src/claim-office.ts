import {
  CLAIM_DEDUCTIBLE,
  CLAIM_HIGH_ENCHANTMENT_REIMBURSEMENT_RATE,
  CLAIM_HIGH_ENCHANTMENT_THRESHOLD,
  COMPONENT_BUNDLE_PREMIUM,
  COMPONENT_BUNDLE_SIZE,
  CURSED_SURCHARGE_RATE,
  DEFAULT_COMPONENT_PRICE,
  DRAGON_MATERIAL_PREFIX,
  FIRST_INSURANCE_SURCHARGE_RATE,
  FLOATING_POINT_EPSILON,
  HIGH_ENCHANTMENT_SURCHARGE_RATE,
  HIGH_ENCHANTMENT_THRESHOLD,
  ITEM_PRICES,
  LOYALTY_DISCOUNT_RATE,
  LOYALTY_YEARS_THRESHOLD,
  POLICY_CAP_MULTIPLIER,
  PROCESSING_FEE,
  SUBSEQUENT_CONTRACT_DISCOUNT_RATE,
} from './constants.js';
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

export interface Policy {
  items: InsuredItem[];
  insuranceSum: number;
  remainingCap: number;
}

function getItemSpec(type: string) {
  return ITEM_PRICES[type.toLowerCase()] ?? DEFAULT_COMPONENT_PRICE;
}

function getItemSurchargeMultiplier(item: InsuredItem): number {
  let multiplier = 1;
  if (item.cursed) {
    multiplier += CURSED_SURCHARGE_RATE;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD) {
    multiplier += HIGH_ENCHANTMENT_SURCHARGE_RATE;
  }
  return multiplier;
}

function calculateComponentGroupPremium(items: InsuredItem[], basePremium: number): number {
  const sorted = [...items].sort(
    (a, b) => getItemSurchargeMultiplier(b) - getItemSurchargeMultiplier(a),
  );
  let total = 0;
  const bundleItemBase = COMPONENT_BUNDLE_PREMIUM / COMPONENT_BUNDLE_SIZE;
  const fullBundlesCount = Math.floor(sorted.length / COMPONENT_BUNDLE_SIZE) * COMPONENT_BUNDLE_SIZE;

  for (let i = 0; i < sorted.length; i++) {
    const effectiveBase = i < fullBundlesCount ? bundleItemBase : basePremium;
    total += effectiveBase * getItemSurchargeMultiplier(sorted[i]);
  }
  return total;
}

function calculateItemsPremium(items: InsuredItem[]): number {
  const componentGroups = new Map<string, InsuredItem[]>();
  let mainItemsTotal = 0;

  for (const item of items) {
    const spec = getItemSpec(item.type);
    if (spec.isComponent) {
      const key = item.type.toLowerCase();
      const group = componentGroups.get(key) ?? [];
      group.push(item);
      componentGroups.set(key, group);
    } else {
      mainItemsTotal += spec.basePremium * getItemSurchargeMultiplier(item);
    }
  }

  let componentsTotal = 0;
  for (const [type, group] of componentGroups.entries()) {
    const spec = getItemSpec(type);
    componentsTotal += calculateComponentGroupPremium(group, spec.basePremium);
  }

  return mainItemsTotal + componentsTotal;
}

function calculateCustomerModifier(customer: Customer, contractCount: number): number {
  let modifier = 1;
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS_THRESHOLD) {
    modifier -= LOYALTY_DISCOUNT_RATE;
  }
  if (contractCount === 0) {
    modifier += FIRST_INSURANCE_SURCHARGE_RATE;
  } else {
    modifier -= SUBSEQUENT_CONTRACT_DISCOUNT_RATE;
  }
  return modifier;
}

export function calculateInsuranceSum(items: InsuredItem[]): number {
  return items.reduce((sum, item) => sum + getItemSpec(item.type).value, 0);
}

export function processQuote(
  step: QuoteStep,
  customer: Customer,
  contractCount: number,
): { result: QuoteResult; policy: Policy } {
  const insuranceSum = calculateInsuranceSum(step.items);
  const itemsPremium = calculateItemsPremium(step.items);
  const customerModifier = calculateCustomerModifier(customer, contractCount);
  const rawPremium = itemsPremium * customerModifier + PROCESSING_FEE;
  const premium = Math.ceil(rawPremium - FLOATING_POINT_EPSILON);

  return {
    result: { premium },
    policy: {
      items: step.items,
      insuranceSum,
      remainingCap: insuranceSum * POLICY_CAP_MULTIPLIER,
    },
  };
}

function isDragonMaterial(material?: string): boolean {
  if (!material) {
    return false;
  }
  return material.toLowerCase().includes(DRAGON_MATERIAL_PREFIX);
}

function getItemReimbursementRate(item?: InsuredItem): number {
  if (!item) {
    return 1;
  }
  if (isDragonMaterial(item.material)) {
    return 1;
  }
  if ((item.enchantment ?? 0) >= CLAIM_HIGH_ENCHANTMENT_THRESHOLD) {
    return CLAIM_HIGH_ENCHANTMENT_REIMBURSEMENT_RATE;
  }
  return 1;
}

function calculateDamageReimbursement(damage: DamageEntry, policyItems: InsuredItem[]): number {
  const matchingItems = policyItems.filter(
    (item) => item.type.toLowerCase() === damage.itemType.toLowerCase(),
  );
  const rates = matchingItems.map(getItemReimbursementRate);
  const rate = rates.length > 0 ? Math.min(...rates) : 1;
  return damage.amount * rate;
}

export function processClaim(step: ClaimStep, policy: Policy): ClaimResult {
  const totalReimbursable = step.incident.damages.reduce(
    (sum, damage) => sum + calculateDamageReimbursement(damage, policy.items),
    0,
  );
  const afterDeductible = Math.max(
    0,
    Math.floor(totalReimbursable + FLOATING_POINT_EPSILON) - CLAIM_DEDUCTIBLE,
  );
  const payout = Math.min(afterDeductible, policy.remainingCap);
  policy.remainingCap -= payout;

  return {
    payout,
    remainingCap: policy.remainingCap,
  };
}

export function runScenario(input: ScenarioInput): ScenarioOutput {
  const policies = new Map<number, Policy>();
  const results: StepResult[] = [];
  let contractCount = 0;

  for (let i = 0; i < input.steps.length; i++) {
    const step = input.steps[i];
    if (step.op === 'quote') {
      const { result, policy } = processQuote(step, input.customer, contractCount);
      policies.set(i, policy);
      results.push(result);
      contractCount++;
    } else {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(`Policy at step ${step.policy} not found`);
      }
      results.push(processClaim(step, policy));
    }
  }

  return { results };
}
