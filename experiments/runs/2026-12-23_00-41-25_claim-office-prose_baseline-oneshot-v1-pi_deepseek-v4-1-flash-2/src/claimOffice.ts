import type {
  ClaimResult,
  ClaimStep,
  Customer,
  ItemInput,
  Policy,
  PolicyItem,
  QuoteResult,
  QuoteStep,
  Scenario,
  ScenarioOutput,
  Step,
  StepResult,
} from './types.js';

interface CatalogEntry {
  value: number;
  premium: number;
}

const MAIN_ITEMS: Record<string, CatalogEntry> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
};

const COMPONENT_VALUE = 250;
const COMPONENT_PREMIUM = 25;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;
const PROCESSING_FEE = 5;
const DEDUCTIBLE = 100;

function isComponent(type: string): boolean {
  return !(type in MAIN_ITEMS);
}

function componentInsuranceValue(type: string): number {
  return isComponent(type) ? COMPONENT_VALUE : MAIN_ITEMS[type].value;
}

/**
 * Build the base-premium portions for all items. Main items have a fixed
 * base premium. Components cost 25 G each, except that each block of three
 * alike components costs 60 G instead of 75 G.
 */
function itemBasePremiums(items: ItemInput[]): number[] {
  const result = new Array<number>(items.length).fill(0);

  // Components of the same type are grouped into blocks of three.
  const componentIndicesByType = new Map<string, number[]>();
  items.forEach((item, index) => {
    if (isComponent(item.type)) {
      const indices = componentIndicesByType.get(item.type) ?? [];
      indices.push(index);
      componentIndicesByType.set(item.type, indices);
    } else {
      result[index] = MAIN_ITEMS[item.type].premium;
    }
  });

  for (const indices of componentIndicesByType.values()) {
    for (let offset = 0; offset < indices.length; offset += COMPONENT_BLOCK_SIZE) {
      const block = indices.slice(offset, offset + COMPONENT_BLOCK_SIZE);
      if (block.length === COMPONENT_BLOCK_SIZE) {
        for (const index of block) {
          result[index] = COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE;
        }
      } else {
        for (const index of block) {
          result[index] = COMPONENT_PREMIUM;
        }
      }
    }
  }

  return result;
}

function riskMultiplier(item: ItemInput): number {
  let multiplier = 1;
  if (item.cursed === true) multiplier *= 1.5;
  if ((item.enchantment ?? 0) >= 5) multiplier *= 1.3;
  return multiplier;
}

function calculatePremium(
  items: ItemInput[],
  customer: Customer,
  isFirstContract: boolean,
): number {
  const bases = itemBasePremiums(items);
  let premium = 0;

  items.forEach((item, index) => {
    premium += bases[index] * riskMultiplier(item);
  });

  // Apply each customer-level modifier to the running premium in turn.
  if (customer.yearsWithMHPCO >= 2) premium *= 0.8;
  if (isFirstContract) premium *= 1.1;
  else premium *= 0.85;

  premium += PROCESSING_FEE;

  // The office rounds every charge up in its own favour.
  return Math.ceil(premium - 1e-9);
}

function toPolicyItem(item: ItemInput): PolicyItem {
  return {
    type: item.type,
    material: item.material,
    enchantment: item.enchantment ?? 0,
    cursed: item.cursed === true,
    insuranceValue: componentInsuranceValue(item.type),
  };
}

function createPolicy(items: ItemInput[]): Policy {
  const policyItems = items.map(toPolicyItem);
  const insuranceSum = policyItems.reduce((sum, item) => sum + item.insuranceValue, 0);
  return {
    items: policyItems,
    insuranceSum,
    remainingCap: insuranceSum * 2,
  };
}

function findPolicyItem(policy: Policy, itemType: string): PolicyItem | undefined {
  const wanted = itemType.toLowerCase();
  return policy.items.find((item) => item.type.toLowerCase() === wanted);
}

function reimbursementRate(item: PolicyItem | undefined): number {
  if (!item) return 1;
  const material = (item.material ?? '').toLowerCase();
  if (material.includes('dragon')) return 1;
  if (item.enchantment >= 8) return 0.5;
  return 1;
}

function processClaim(step: ClaimStep, policy: Policy): ClaimResult {
  let reimbursable = 0;
  for (const damage of step.incident.damages) {
    const item = findPolicyItem(policy, damage.itemType);
    reimbursable += damage.amount * reimbursementRate(item);
  }

  // A single deductible applies to the damage event as a whole.
  let payout = Math.max(0, reimbursable - DEDUCTIBLE);
  payout = Math.floor(payout);
  payout = Math.min(payout, policy.remainingCap);

  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

/**
 * Execute all steps in a scenario sequentially and return their results.
 */
export function runScenario(scenario: Scenario): ScenarioOutput {
  const policies = new Map<number, Policy>();
  const results: StepResult[] = [];
  let quoteCount = 0;

  scenario.steps.forEach((step: Step, index: number) => {
    if (step.op === 'quote') {
      const quoteStep = step as QuoteStep;
      const premium = calculatePremium(
        quoteStep.items,
        scenario.customer,
        quoteCount === 0,
      );
      policies.set(index, createPolicy(quoteStep.items));
      quoteCount += 1;
      const result: QuoteResult = { premium };
      results.push(result);
      return;
    }

    const claimStep = step as ClaimStep;
    const policy = policies.get(claimStep.policy);
    if (!policy) {
      results.push({ payout: 0, remainingCap: 0 });
      return;
    }
    results.push(processClaim(claimStep, policy));
  });

  return { results };
}

export { calculatePremium, createPolicy };
