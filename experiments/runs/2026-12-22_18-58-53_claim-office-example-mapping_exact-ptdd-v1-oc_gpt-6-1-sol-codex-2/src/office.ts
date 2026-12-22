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

export type Step =
  | { op: "quote"; items: Item[] }
  | { op: "claim"; policy: number; incident: { cause: string; damages: Damage[] } };

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Step[];
}

export type Result = { premium: number } | { payout: number; remainingCap: number };

interface Policy {
  items: Item[];
  remainingCap: number;
}

const PROCESSING_FEE = 5;
const INITIAL_ASSESSMENT = 0.1;
const CURSE_SURCHARGE = 0.5;
const HIGH_ENCHANTMENT = 5;
const ENCHANTMENT_SURCHARGE = 0.3;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 0.2;
const FOLLOW_UP_DISCOUNT = 0.15;
const CAP_MULTIPLIER = 2;
const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT = 0.5;
const COMPONENT_VALUE = 250;
const INSURANCE_VALUE: Record<string, number> = {
  sword: 1000, amulet: 600, staff: 800, potion: 400,
  rune: COMPONENT_VALUE, moonstone: COMPONENT_VALUE,
};
const COMPONENT_PREMIUM = 25;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const COMPONENT_TYPES = new Set(["rune", "moonstone"]);
const BASE_PREMIUM: Record<string, number> = {
  sword: 100, amulet: 60, staff: 80, potion: 40,
  rune: COMPONENT_PREMIUM, moonstone: COMPONENT_PREMIUM,
};

function hasComponentBlock(item: Item, items: Item[]): boolean {
  return COMPONENT_TYPES.has(item.type)
    && items.filter((other) => other.type === item.type).length === BLOCK_SIZE;
}

function itemBasePremium(item: Item, items: Item[]): number {
  if (!Object.hasOwn(BASE_PREMIUM, item.type)) throw new Error(`Unknown item type: ${item.type}`);
  if (hasComponentBlock(item, items)) {
    return BLOCK_PREMIUM / BLOCK_SIZE;
  }
  return BASE_PREMIUM[item.type];
}

function curseSurcharge(item: Item, base: number): number {
  return item.cursed ? base * CURSE_SURCHARGE : 0;
}

function enchantmentSurcharge(item: Item, base: number): number {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT ? base * ENCHANTMENT_SURCHARGE : 0;
}

function itemRiskSurcharge(item: Item, base: number): number {
  return curseSurcharge(item, base) + enchantmentSurcharge(item, base);
}

function loyaltyDiscount(base: number, yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= LOYALTY_YEARS ? base * LOYALTY_DISCOUNT : 0;
}

function followUpDiscount(base: number, previousContracts: number): number {
  return previousContracts > 0 ? base * FOLLOW_UP_DISCOUNT : 0;
}

function quotePremium(items: Item[], yearsWithMHPCO: number, previousContracts: number): number {
  const base = items.reduce((sum, item) => sum + itemBasePremium(item, items), 0);
  const risk = items.reduce((sum, item) =>
    sum + itemRiskSurcharge(item, itemBasePremium(item, items)), 0);
  const loyalty = loyaltyDiscount(base, yearsWithMHPCO);
  const followUp = followUpDiscount(base, previousContracts);
  return Math.ceil(base + risk + base * INITIAL_ASSESSMENT - loyalty - followUp + PROCESSING_FEE);
}

function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + (INSURANCE_VALUE[item.type] ?? 0), 0);
}

function initialCap(items: Item[]): number {
  return insuranceSum(items) * CAP_MULTIPLIER;
}

function reimbursedDamage(damage: Damage, item: Item): number {
  const rate = (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL ? REDUCED_REIMBURSEMENT : 1;
  return damage.amount * rate;
}

function damagePayout(damage: Damage, item: Item): number {
  return Math.max(0, reimbursedDamage(damage, item) - DEDUCTIBLE);
}

function validateDamage(damage: Damage): void {
  if (damage.amount < 0) throw new Error("Damage amount must not be negative");
}

function takeInsuredItem(availableItems: Item[], damage: Damage): Item {
  const index = availableItems.findIndex((insured) => insured.type === damage.itemType);
  if (index === -1) throw new Error(`Item is not insured: ${damage.itemType}`);
  return availableItems.splice(index, 1)[0];
}

function claimEntitlement(items: Item[], damages: Damage[]): number {
  const available = [...items];
  return damages.reduce((sum, damage) => {
    validateDamage(damage);
    return sum + damagePayout(damage, takeInsuredItem(available, damage));
  }, 0);
}

function processClaim(policy: Policy, damages: Damage[]): Result {
  const desired = claimEntitlement(policy.items, damages);
  const payout = Math.floor(Math.min(desired, policy.remainingCap));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function runScenario(scenario: Scenario): { results: Result[] } {
  let contracts = 0;
  const policies = new Map<number, Policy>();
  return { results: scenario.steps.map((step, index) => {
    if (step.op === "quote") {
      policies.set(index, { items: step.items, remainingCap: initialCap(step.items) });
      return { premium: quotePremium(step.items, scenario.customer.yearsWithMHPCO, contracts++) };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error("Claim must reference an earlier quote");
    return processClaim(policy, step.incident.damages);
  }) };
}
