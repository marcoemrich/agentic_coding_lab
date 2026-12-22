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
const SWORD_BASE = 100;
const AMULET_BASE = 60;
const STAFF_BASE = 80;
const POTION_BASE = 40;
const COMPONENT_BASE = 25;
const BLOCK_SIZE = 3;
const BLOCK_BASE = 60;
const INITIAL_RATE = 0.1;
const CURSE_RATE = 0.5;
const HIGH_ENCHANTMENT = 5;
const ENCHANTMENT_RATE = 0.3;
const LOYALTY_YEARS = 2;
const LOYALTY_RATE = 0.2;
const FOLLOW_UP_RATE = 0.15;
const INSURANCE_VALUES: Record<string, number> = {
  sword: 1000,
  amulet: 600,
  staff: 800,
  potion: 400,
  rune: 250,
  moonstone: 250,
};
const CAP_MULTIPLIER = 2;
const DEDUCTIBLE = 100;
const LIMITED_REIMBURSEMENT_LEVEL = 8;
const LIMITED_REIMBURSEMENT_RATE = 0.5;

function isComponent(item: Item): boolean {
  return item.type === "rune" || item.type === "moonstone";
}

function componentBasePremium(alikeCount: number): number {
  return alikeCount === BLOCK_SIZE ? BLOCK_BASE / BLOCK_SIZE : COMPONENT_BASE;
}

function countAlikeComponents(component: Item, items: Item[]): number {
  return items.filter(candidate => candidate.type === component.type).length;
}

function mainItemBasePremium(type: string): number {
  if (type === "potion") return POTION_BASE;
  if (type === "staff") return STAFF_BASE;
  if (type === "amulet") return AMULET_BASE;
  if (type === "sword") return SWORD_BASE;
  throw new Error(`Unknown item type: ${type}`);
}

function itemBasePremium(item: Item, items: Item[]): number {
  if (isComponent(item)) {
    return componentBasePremium(countAlikeComponents(item, items));
  }
  return mainItemBasePremium(item.type);
}

function calculateBasePremium(items: Item[]): number {
  return items.reduce((total, item) => total + itemBasePremium(item, items), 0);
}

function initialAssessmentSurcharge(policyBasePremium: number): number {
  return policyBasePremium * INITIAL_RATE;
}

function curseSurcharge(items: Item[]): number {
  return items.reduce((total, item) => total + (item.cursed ? itemBasePremium(item, items) * CURSE_RATE : 0), 0);
}

function highEnchantmentSurcharge(items: Item[]): number {
  return items.reduce((total, item) => total + ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT ? itemBasePremium(item, items) * ENCHANTMENT_RATE : 0), 0);
}

function loyaltyDiscount(policyBasePremium: number, yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= LOYALTY_YEARS ? policyBasePremium * LOYALTY_RATE : 0;
}

function followUpContractDiscount(policyBasePremium: number, previousContracts: number): number {
  return previousContracts > 0 ? policyBasePremium * FOLLOW_UP_RATE : 0;
}

function finalizePremium(unroundedPremium: number): number {
  return Math.ceil(unroundedPremium + PROCESSING_FEE);
}

function calculatePremium(items: Item[], yearsWithMHPCO: number, previousContracts: number): number {
  const base = calculateBasePremium(items);
  const curse = curseSurcharge(items);
  const enchanted = highEnchantmentSurcharge(items);
  const loyalty = loyaltyDiscount(base, yearsWithMHPCO);
  const followUp = followUpContractDiscount(base, previousContracts);
  return finalizePremium(base + curse + enchanted + initialAssessmentSurcharge(base) - loyalty - followUp);
}

function reimbursementBeforeDeductible(item: Item, damageAmount: number): number {
  return (item.enchantment ?? 0) >= LIMITED_REIMBURSEMENT_LEVEL
    ? damageAmount * LIMITED_REIMBURSEMENT_RATE
    : damageAmount;
}

function reimbursementAfterDeductible(damageAmount: number): number {
  return Math.max(0, damageAmount - DEDUCTIBLE);
}

function validateDamageAmount(damageAmount: number): void {
  if (damageAmount < 0) throw new Error("Damage amount must not be negative");
}

function itemReimbursement(item: Item, damageAmount: number): number {
  validateDamageAmount(damageAmount);
  return reimbursementAfterDeductible(reimbursementBeforeDeductible(item, damageAmount));
}

function takeCoveredItemOfType(availableItems: Item[], itemType: string): Item {
  const index = availableItems.findIndex(candidate => candidate.type === itemType);
  if (index < 0) throw new Error(`Damage exceeds policy coverage for ${itemType}`);
  const [item] = availableItems.splice(index, 1);
  return item;
}

function matchCoveredDamages(items: Item[], damages: Damage[]): { item: Item; amount: number }[] {
  const availableItems = [...items];
  return damages.map(damage => ({
    item: takeCoveredItemOfType(availableItems, damage.itemType),
    amount: damage.amount,
  }));
}

function reimbursementBeforeCap(items: Item[], damages: Damage[]): number {
  return matchCoveredDamages(items, damages).reduce(
    (total, { item, amount }) => total + itemReimbursement(item, amount), 0,
  );
}

function insuranceSum(items: Item[]): number {
  return items.reduce((total, item) => total + INSURANCE_VALUES[item.type], 0);
}

function initialPolicyCap(items: Item[]): number {
  return insuranceSum(items) * CAP_MULTIPLIER;
}

function createPolicy(items: Item[]): Policy {
  return { items, remainingCap: initialPolicyCap(items) };
}

function finalizePayout(unroundedPayout: number): number {
  return Math.floor(unroundedPayout);
}

function applyPolicyCap(desiredPayout: number, remainingCap: number): { payout: number; remainingCap: number } {
  const payout = finalizePayout(Math.min(desiredPayout, remainingCap));
  return { payout, remainingCap: remainingCap - payout };
}

function settleClaim(policy: Policy, damages: Damage[]): { payout: number; remainingCap: number } {
  const desiredPayout = reimbursementBeforeCap(policy.items, damages);
  const settlement = applyPolicyCap(desiredPayout, policy.remainingCap);
  policy.remainingCap = settlement.remainingCap;
  return settlement;
}

function policyFromEarlierQuote(policies: Map<number, Policy>, quoteStepIndex: number): Policy {
  const policy = policies.get(quoteStepIndex);
  if (!policy) throw new Error("Claim must reference an earlier quote");
  return policy;
}

export function runScenario(scenario: Scenario): { results: Result[] } {
  let previousContracts = 0;
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index): Result => {
    if (step.op === "quote") {
      const premium = calculatePremium(step.items, scenario.customer.yearsWithMHPCO, previousContracts);
      previousContracts++;
      policies.set(index, createPolicy(step.items));
      return { premium };
    }
    const policy = policyFromEarlierQuote(policies, step.policy);
    return settleClaim(policy, step.incident.damages);
  });
  return { results };
}
