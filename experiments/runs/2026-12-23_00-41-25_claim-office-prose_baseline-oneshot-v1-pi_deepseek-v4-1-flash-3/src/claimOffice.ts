export type ItemType =
  | "sword"
  | "amulet"
  | "staff"
  | "potion"
  | "rune"
  | "moonstone"
  | string;

export interface Item {
  type: ItemType;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Customer {
  yearsWithMHPCO: number;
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
  op: "quote";
  items: Item[];
}

export interface ClaimStep {
  op: "claim";
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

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

export interface Policy {
  items: Item[];
  insuranceSum: number;
  remainingCap: number;
}

interface PriceInfo {
  insuredValue: number;
  basePremium: number;
}

const MAIN_PRICES: Record<string, PriceInfo> = {
  sword: { insuredValue: 1000, basePremium: 100 },
  amulet: { insuredValue: 600, basePremium: 60 },
  staff: { insuredValue: 800, basePremium: 80 },
  potion: { insuredValue: 400, basePremium: 40 },
};

const COMPONENT_PRICE: PriceInfo = { insuredValue: 250, basePremium: 25 };
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;

export function isMainItem(type: string): boolean {
  return Object.prototype.hasOwnProperty.call(MAIN_PRICES, type);
}

export function insuredValueOf(item: Item): number {
  if (isMainItem(item.type)) {
    return MAIN_PRICES[item.type].insuredValue;
  }
  return COMPONENT_PRICE.insuredValue;
}

export function basePremiumOf(item: Item): number {
  if (isMainItem(item.type)) {
    return MAIN_PRICES[item.type].basePremium;
  }
  return COMPONENT_PRICE.basePremium;
}

/**
 * Risk multiplier for a single item. Cursed and highly enchanted items
 * carry surcharges which stack multiplicatively.
 */
export function riskMultiplier(item: Item): number {
  let multiplier = 1;
  if (item.cursed === true) {
    multiplier *= 1.5;
  }
  if ((item.enchantment ?? 0) >= 5) {
    multiplier *= 1.3;
  }
  return multiplier;
}

/**
 * Base premiums for all items, taking the special building-block price for
 * groups of three alike components into account. The special price is
 * distributed across the three components so item-level risk modifiers still
 * apply to each component.
 */
function itemBasePremiums(items: Item[]): number[] {
  const result = new Array<number>(items.length).fill(0);
  const componentGroups = new Map<string, number[]>();

  items.forEach((item, index) => {
    if (isMainItem(item.type)) {
      result[index] = basePremiumOf(item);
    } else {
      const group = componentGroups.get(item.type) ?? [];
      group.push(index);
      componentGroups.set(item.type, group);
    }
  });

  for (const indices of componentGroups.values()) {
    const fullBlocks = Math.floor(indices.length / COMPONENT_BLOCK_SIZE);
    let cursor = 0;
    for (let block = 0; block < fullBlocks; block++) {
      const perItem = COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE;
      for (let i = 0; i < COMPONENT_BLOCK_SIZE; i++) {
        result[indices[cursor++]] = perItem;
      }
    }
    while (cursor < indices.length) {
      result[indices[cursor++]] = COMPONENT_PRICE.basePremium;
    }
  }

  return result;
}

export function insuranceSumOf(items: Item[]): number {
  return items.reduce((sum, item) => sum + insuredValueOf(item), 0);
}

/**
 * Compute the premium for a quote. The MHPCO rounds all amounts in its own
 * favour, so the final premium is rounded up to a whole G.
 */
function roundUp(value: number): number {
  return Math.ceil(value - 1e-9);
}

export function quotePremium(
  items: Item[],
  customer: Customer,
  isFirstContract: boolean,
): number {
  const bases = itemBasePremiums(items);
  let premium = 0;

  items.forEach((item, index) => {
    premium += bases[index] * riskMultiplier(item);
  });

  if (customer.yearsWithMHPCO >= 2) {
    premium *= 0.8;
  }

  if (isFirstContract) {
    premium *= 1.1;
  } else {
    premium *= 0.85;
  }

  premium += 5;
  return roundUp(premium);
}

function findPolicyItem(items: Item[], itemType: string): Item | undefined {
  return items.find((item) => item.type === itemType);
}

function reimbursementRate(item: Item | undefined): number {
  if (!item) {
    return 1;
  }
  if ((item.material ?? "").toLowerCase() === "dragon") {
    return 1;
  }
  if ((item.enchantment ?? 0) >= 8) {
    return 0.5;
  }
  return 1;
}

export interface ClaimOutcome {
  payout: number;
  remainingCap: number;
}

export function processClaim(policy: Policy, incident: Incident): ClaimOutcome {
  let coveredDamage = 0;
  for (const damage of incident.damages) {
    const item = findPolicyItem(policy.items, damage.itemType);
    coveredDamage += damage.amount * reimbursementRate(item);
  }

  const deductible = 100;
  const afterDeductible = Math.max(0, coveredDamage - deductible);
  const payout = Math.max(
    0,
    Math.floor(Math.min(afterDeductible, policy.remainingCap)),
  );
  policy.remainingCap -= payout;

  return { payout, remainingCap: policy.remainingCap };
}

export function runScenario(scenario: Scenario): Result[] {
  const results: Result[] = [];
  const policies = new Map<number, Policy>();
  let quoteCount = 0;

  scenario.steps.forEach((step, stepIndex) => {
    if (step.op === "quote") {
      const isFirstContract = quoteCount === 0;
      quoteCount += 1;

      const premium = quotePremium(
        step.items,
        scenario.customer,
        isFirstContract,
      );
      const insuranceSum = insuranceSumOf(step.items);
      policies.set(stepIndex, {
        items: step.items,
        insuranceSum,
        remainingCap: insuranceSum * 2,
      });
      results.push({ premium });
    } else {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(`Unknown policy at step ${step.policy}`);
      }
      results.push(processClaim(policy, step.incident));
    }
  });

  return results;
}
