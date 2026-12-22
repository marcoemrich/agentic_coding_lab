export type Item = {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
};

export type Damage = { itemType: string; amount: number };
export type Step =
  | { op: "quote"; items: Item[] }
  | { op: "claim"; policy: number; incident: { cause: string; damages: Damage[] } };
export type Scenario = { customer: { yearsWithMHPCO: number }; steps: Step[] };
export type Result = { premium: number } | { payout: number; remainingCap: number };
type Policy = { items: Item[]; remainingCap: number };

const PROCESSING_FEE = 5;
const BASE_PREMIUMS: Record<string, number> = { sword: 100, amulet: 60, staff: 80, potion: 40, rune: 25, moonstone: 25 };
const FIRST_INSURANCE_RATE = 0.1;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;
const CURSE_RATE = 0.5;
const HIGH_ENCHANTMENT_LEVEL = 5;
const ENCHANTMENT_RATE = 0.3;
const LOYALTY_YEARS = 2;
const LOYALTY_RATE = 0.2;
const FOLLOW_UP_RATE = 0.15;
const INSURANCE_VALUES: Record<string, number> = { sword: 1000, rune: 250, amulet: 600, staff: 800, potion: 400, moonstone: 250 };
const CAP_MULTIPLIER = 2;
const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const ENCHANTED_REIMBURSEMENT_RATE = 0.5;

function firstInsuranceSurcharge(basePremium: number): number {
  return basePremium * FIRST_INSURANCE_RATE;
}

function itemBasePremium(item: Item, items: Item[]): number {
  return isComponentBlock(item, items)
    ? COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE : BASE_PREMIUMS[item.type];
}

function isComponentBlock(item: Item, items: Item[]): boolean {
  return (item.type === "rune" || item.type === "moonstone")
    && items.filter(candidate => candidate.type === item.type).length === COMPONENT_BLOCK_SIZE;
}

function policyBasePremium(items: Item[]): number {
  return items.reduce((sum, item) => sum + itemBasePremium(item, items), 0);
}

function roundPremiumUp(premium: number): number {
  return Math.ceil(premium);
}

function cursedItemSurcharge(items: Item[]): number {
  return items.reduce((sum, item) => sum + (item.cursed ? itemBasePremium(item, items) * CURSE_RATE : 0), 0);
}

function highEnchantmentSurcharge(items: Item[]): number {
  return items.reduce((sum, item) => sum + ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL
    ? itemBasePremium(item, items) * ENCHANTMENT_RATE : 0), 0);
}

function loyaltyDiscount(basePremium: number, yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= LOYALTY_YEARS ? basePremium * LOYALTY_RATE : 0;
}

function followUpContractDiscount(basePremium: number, previousContracts: number): number {
  return previousContracts > 0 ? basePremium * FOLLOW_UP_RATE : 0;
}

function quotePremium(items: Item[], yearsWithMHPCO: number, previousContracts: number): number {
  const basePremium = policyBasePremium(items);
  return roundPremiumUp(basePremium + cursedItemSurcharge(items) + highEnchantmentSurcharge(items)
    + firstInsuranceSurcharge(basePremium) - loyaltyDiscount(basePremium, yearsWithMHPCO)
    - followUpContractDiscount(basePremium, previousContracts) + PROCESSING_FEE);
}

function policyInsuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + INSURANCE_VALUES[item.type], 0);
}

function requireCataloguedItems(items: Item[]): void {
  for (const item of items) {
    if (!Object.hasOwn(INSURANCE_VALUES, item.type)) {
      throw new Error(`Unknown item type: ${item.type}`);
    }
  }
}

function createPolicy(items: Item[]): Policy {
  requireCataloguedItems(items);
  return { items, remainingCap: policyInsuranceSum(items) * CAP_MULTIPLIER };
}

function damageReimbursementRate(item: Item): number {
  return (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL ? ENCHANTED_REIMBURSEMENT_RATE : 1;
}

function applyDamageDeductible(reimbursement: number): number {
  return Math.max(0, reimbursement - DEDUCTIBLE);
}

function requireNonNegativeDamageAmount(amount: number): void {
  if (amount < 0) {
    throw new Error("Damage amount must not be negative");
  }
}

function damagePayout(damage: Damage, item: Item): number {
  requireNonNegativeDamageAmount(damage.amount);
  return applyDamageDeductible(damage.amount * damageReimbursementRate(item));
}

function claimItemAllocator(items: Item[]): (itemType: string) => Item {
  const availableItems = [...items];
  return function allocateInsuredItem(itemType: string): Item {
    const index = availableItems.findIndex(candidate => candidate.type === itemType);
    if (index < 0) {
      throw new Error(`No insured item available for damage type: ${itemType}`);
    }
    return availableItems.splice(index, 1)[0];
  };
}

function claimPayout(damages: Damage[], items: Item[]): number {
  const allocateInsuredItem = claimItemAllocator(items);
  return damages.reduce((sum, damage) => {
    const item = allocateInsuredItem(damage.itemType);
    return sum + damagePayout(damage, item);
  }, 0);
}

function capClaimPayout(requestedPayout: number, remainingCap: number): number {
  return Math.min(requestedPayout, remainingCap);
}

function roundPayoutDown(payout: number): number {
  return Math.floor(payout);
}

function settleClaim(policy: Policy, damages: Damage[]): Result {
  const payout = roundPayoutDown(capClaimPayout(claimPayout(damages, policy.items), policy.remainingCap));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function runScenario(scenario: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  let previousContracts = 0;
  const results = scenario.steps.map((step, index): Result => {
    if (step.op === "quote") {
      policies.set(index, createPolicy(step.items));
      return { premium: quotePremium(step.items, scenario.customer.yearsWithMHPCO, previousContracts++) };
    }
    const policy = policies.get(step.policy)!;
    return settleClaim(policy, step.incident.damages);
  });
  return { results };
}
