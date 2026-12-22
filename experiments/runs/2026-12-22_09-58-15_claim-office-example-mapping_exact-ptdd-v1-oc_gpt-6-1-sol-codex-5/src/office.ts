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

interface Policy {
  items: Item[];
  remainingCap: number;
}

type Result = { premium: number } | { payout: number; remainingCap: number };

const processingFee = 5;
const basePremiums: Record<string, number> = {
  sword: 100, amulet: 60, staff: 80, potion: 40, rune: 25, moonstone: 25,
};
const initialAssessmentRate = 0.1;
const blockSize = 3;
const blockPremium = 60;
const componentTypes = new Set(["rune", "moonstone"]);
const curseRate = 0.5;
const loyaltyYears = 2;
const loyaltyRate = 0.2;
const highEnchantment = 5;
const enchantmentRiskRate = 0.3;
const followUpRate = 0.15;
const insuranceValues: Record<string, number> = {
  sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250,
};
const capMultiplier = 2;
const deductible = 100;
const reducedReimbursementEnchantment = 8;
const reducedReimbursementRate = 0.5;

function itemBasePremium(item: Item, items: Item[]) {
  if (!Object.hasOwn(basePremiums, item.type)) throw new Error(`Unknown item type: ${item.type}`);
  const alikeCount = items.filter(other => other.type === item.type).length;
  return componentTypes.has(item.type) && alikeCount === blockSize
    ? blockPremium / blockSize : basePremiums[item.type];
}

function policyBasePremium(items: Item[]) {
  return items.reduce((sum, item) => sum + itemBasePremium(item, items), 0);
}

function curseSurcharge(item: Item, base: number) {
  return item.cursed ? base * curseRate : 0;
}

function enchantmentSurcharge(item: Item, base: number) {
  return (item.enchantment ?? 0) >= highEnchantment ? base * enchantmentRiskRate : 0;
}

function itemRiskSurcharge(item: Item, base: number) {
  return curseSurcharge(item, base) + enchantmentSurcharge(item, base);
}

function loyaltyDiscount(base: number, yearsWithMHPCO: number) {
  return yearsWithMHPCO >= loyaltyYears ? base * loyaltyRate : 0;
}

function followUpDiscount(base: number, previousContracts: number) {
  return previousContracts > 0 ? base * followUpRate : 0;
}

function quotePremium(items: Item[], yearsWithMHPCO: number, previousContracts: number) {
  const base = policyBasePremium(items);
  const risk = items.reduce((sum, item) =>
    sum + itemRiskSurcharge(item, itemBasePremium(item, items)), 0);
  return Math.ceil(base + risk + base * initialAssessmentRate
    - loyaltyDiscount(base, yearsWithMHPCO)
    - followUpDiscount(base, previousContracts) + processingFee);
}

function reimbursableDamage(item: Item, amount: number) {
  const rate = (item.enchantment ?? 0) >= reducedReimbursementEnchantment
    ? reducedReimbursementRate : 1;
  return amount * rate;
}

function validateDamageAmount(amount: number) {
  if (amount < 0) throw new Error("Damage amount must not be negative");
}

function damagePayout(item: Item, amount: number) {
  validateDamageAmount(amount);
  return Math.max(0, reimbursableDamage(item, amount) - deductible);
}

function takeInsuredItem(items: Item[], itemType: string) {
  const index = items.findIndex(item => item.type === itemType);
  if (index < 0) throw new Error(`No insured item available: ${itemType}`);
  return items.splice(index, 1)[0];
}

function incidentPayout(items: Item[], damages: Damage[]) {
  const availableItems = [...items];
  return damages.reduce((sum, damage) => {
    const item = takeInsuredItem(availableItems, damage.itemType);
    return sum + damagePayout(item, damage.amount);
  }, 0);
}

function settleClaim(policy: Policy, damages: Damage[]) {
  const payout = Math.floor(Math.min(incidentPayout(policy.items, damages), policy.remainingCap));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, item) => sum + insuranceValues[item.type], 0);
  return { items, remainingCap: insuranceSum * capMultiplier };
}

export function runScenario(scenario: Scenario) {
  let previousContracts = 0;
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index): Result => {
    if (step.op === "quote") {
      const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, previousContracts);
      policies.set(index, createPolicy(step.items));
      previousContracts++;
      return { premium };
    }
    const policy = policies.get(step.policy)!;
    return settleClaim(policy, step.incident.damages);
  });
  return { results };
}
