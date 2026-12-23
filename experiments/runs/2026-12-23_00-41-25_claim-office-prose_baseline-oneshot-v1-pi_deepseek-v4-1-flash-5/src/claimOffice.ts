export type ItemType =
  | 'sword'
  | 'amulet'
  | 'staff'
  | 'potion'
  | 'rune'
  | 'moonstone'
  | (string & {});

export interface Item {
  type: ItemType;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

export interface Customer {
  yearsWithMHPCO: number;
}

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export type Result = QuoteResult | ClaimResult;

export interface ScenarioOutput {
  results: Result[];
}

interface ItemPricing {
  value: number;
  basePremium: number;
}

const MAIN_ITEM_PRICING: Record<string, ItemPricing> = {
  sword: { value: 1000, basePremium: 100 },
  amulet: { value: 600, basePremium: 60 },
  staff: { value: 800, basePremium: 80 },
  potion: { value: 400, basePremium: 40 },
};

const COMPONENT_VALUE = 250;
const COMPONENT_BASE_PREMIUM = 25;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_BASE_PREMIUM = 60;

const PROCESSING_FEE = 5;
const DEDUCTIBLE = 100;

export interface Policy {
  items: Item[];
  insuranceSum: number;
  cap: number;
  paid: number;
}

function isComponent(item: Item): boolean {
  return !(item.type in MAIN_ITEM_PRICING);
}

function itemValue(item: Item): number {
  const pricing = MAIN_ITEM_PRICING[item.type];
  return pricing ? pricing.value : COMPONENT_VALUE;
}

/**
 * Base premiums for all items, accounting for the special price for building
 * blocks of three alike components.
 */
function basePremiums(items: Item[]): number[] {
  const premiums = new Array<number>(items.length).fill(0);
  const componentIndicesByType = new Map<string, number[]>();

  items.forEach((item, index) => {
    if (!isComponent(item)) {
      premiums[index] = MAIN_ITEM_PRICING[item.type].basePremium;
      return;
    }
    const indices = componentIndicesByType.get(item.type) ?? [];
    indices.push(index);
    componentIndicesByType.set(item.type, indices);
  });

  for (const indices of componentIndicesByType.values()) {
    let position = 0;
    while (position + COMPONENT_BLOCK_SIZE <= indices.length) {
      const block = indices.slice(position, position + COMPONENT_BLOCK_SIZE);
      const perItem = COMPONENT_BLOCK_BASE_PREMIUM / COMPONENT_BLOCK_SIZE;
      for (const index of block) {
        premiums[index] = perItem;
      }
      position += COMPONENT_BLOCK_SIZE;
    }
    while (position < indices.length) {
      premiums[indices[position]] = COMPONENT_BASE_PREMIUM;
      position += 1;
    }
  }

  return premiums;
}

function itemRiskMultiplier(item: Item): number {
  let surcharge = 0;
  if (item.cursed === true) {
    surcharge += 0.5;
  }
  if ((item.enchantment ?? 0) >= 5) {
    surcharge += 0.3;
  }
  return 1 + surcharge;
}

function calculateQuote(
  items: Item[],
  customer: Customer,
  quoteIndex: number,
): QuoteResult {
  const bases = basePremiums(items);
  const riskPremium = items.reduce(
    (sum, item, index) => sum + bases[index] * itemRiskMultiplier(item),
    0,
  );

  let premium = riskPremium;

  // Long-standing customers get a 20 % loyalty discount.
  if (customer.yearsWithMHPCO >= 2) {
    premium *= 0.8;
  }

  // The first contract carries a 10 % initial assessment surcharge; later
  // contracts receive a 15 % discount.
  if (quoteIndex === 0) {
    premium *= 1.1;
  } else {
    premium *= 0.85;
  }

  // Round in MHPCO's favour (up), then add the processing fee. Trim binary
  // floating point noise first so exact integer results stay exact.
  const rounded = Math.ceil(Number(premium.toFixed(6)));
  return { premium: rounded + PROCESSING_FEE };
}

function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, item) => sum + itemValue(item), 0);
  return {
    items,
    insuranceSum,
    cap: insuranceSum * 2,
    paid: 0,
  };
}

function isDragonMaterial(item: Item | undefined): boolean {
  if (!item?.material) {
    return false;
  }
  return item.material.toLowerCase().includes('dragon');
}

function isHighlyEnchanted(item: Item | undefined): boolean {
  return (item?.enchantment ?? 0) >= 8;
}

function coveredDamageAmount(policy: Policy, damage: Damage): number {
  const item = policy.items.find((candidate) => candidate.type === damage.itemType);

  // Dragon material is fully reimbursed (and overrides the high-enchantment
  // partial reimbursement when both apply).
  if (isDragonMaterial(item)) {
    return damage.amount;
  }

  // High-enchantment items are reimbursed at 50 %.
  if (isHighlyEnchanted(item)) {
    return damage.amount * 0.5;
  }

  // Ordinary damage to an insured item is fully reimbursed.
  return damage.amount;
}

function processClaim(policy: Policy, incident: Incident): ClaimResult {
  const covered = incident.damages.reduce(
    (sum, damage) => sum + coveredDamageAmount(policy, damage),
    0,
  );

  // One deductible applies per damage event. Payouts are rounded down in
  // MHPCO's favour.
  const afterDeductible = Math.max(0, covered - DEDUCTIBLE);
  const eligiblePayout = Math.floor(afterDeductible);

  const remainingBefore = Math.max(0, policy.cap - policy.paid);
  const payout = Math.min(eligiblePayout, remainingBefore);
  policy.paid += payout;

  return {
    payout,
    remainingCap: Math.max(0, policy.cap - policy.paid),
  };
}

export function processScenario(scenario: Scenario): ScenarioOutput {
  const results: Result[] = [];
  const policies = new Map<number, Policy>();
  let quoteCount = 0;

  scenario.steps.forEach((step, stepIndex) => {
    if (step.op === 'quote') {
      const result = calculateQuote(step.items, scenario.customer, quoteCount);
      quoteCount += 1;
      policies.set(stepIndex, createPolicy(step.items));
      results.push(result);
      return;
    }

    const policy = policies.get(step.policy);
    if (!policy) {
      throw new Error(`No policy found for quote step index ${step.policy}`);
    }
    results.push(processClaim(policy, step.incident));
  });

  return { results };
}
