const PROCESSING_FEE = 5;

const FIRST_INSURANCE_PERCENT = 10;
const CURSE_PERCENT = 50;
const LOYALTY_YEARS = 2;
const LOYALTY_PERCENT = 20;
const FOLLOW_UP_PERCENT = 15;
const HIGH_ENCHANTMENT = 5;
const HIGH_ENCHANTMENT_PERCENT = 30;
const PERCENT_SCALE = 100;
const INDIVIDUAL_COMPONENT_PREMIUM = 25;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;
const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;
const CAP_MULTIPLIER = 2;
const COMPONENT_INSURANCE_VALUE = 250;
const componentTypes = new Set(["rune", "moonstone"]);
const mainItemPrices = new Map(Object.entries({
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
}));

type Item = { type: string; cursed?: boolean; enchantment?: number };
type Quote = { op: string; items: Item[] };
type Damage = { itemType: string; amount: number };
type Claim = { op: string; policy: number; incident: { cause: string; damages: Damage[] } };
type Scenario = { steps: Array<Quote | Claim>; customer?: { yearsWithMHPCO: number } };

function initialAssessmentSurcharge(basePremium: number) {
  return basePremium * FIRST_INSURANCE_PERCENT / PERCENT_SCALE;
}

function mainItemPrice(type: string) {
  const price = mainItemPrices.get(type);
  if (price === undefined) throw new Error(`Unknown item type: ${type}`);
  return price;
}

function itemGroupBasePremium(type: string, count: number) {
  if (componentTypes.has(type)) {
    return count === COMPONENT_BLOCK_SIZE
      ? COMPONENT_BLOCK_PREMIUM
      : count * INDIVIDUAL_COMPONENT_PREMIUM;
  }
  return count * mainItemPrice(type).basePremium;
}

function curseRiskSurcharge({ cursed }: Item, itemBasePremium: number) {
  return cursed ? itemBasePremium * CURSE_PERCENT / PERCENT_SCALE : 0;
}

function highEnchantmentRiskSurcharge({ enchantment }: Item, itemBasePremium: number) {
  return (enchantment ?? 0) >= HIGH_ENCHANTMENT
    ? itemBasePremium * HIGH_ENCHANTMENT_PERCENT / PERCENT_SCALE
    : 0;
}

function loyaltyDiscount(yearsWithMHPCO: number, policyBasePremium: number) {
  return yearsWithMHPCO >= LOYALTY_YEARS
    ? policyBasePremium * LOYALTY_PERCENT / PERCENT_SCALE
    : 0;
}

function followUpContractDiscount(isFollowUp: boolean, policyBasePremium: number) {
  return isFollowUp ? policyBasePremium * FOLLOW_UP_PERCENT / PERCENT_SCALE : 0;
}

function roundPremiumInOfficeFavor(unroundedPremium: number) {
  return Math.ceil(unroundedPremium);
}

function itemPremiumTotals(items: Item[]) {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  let basePremium = 0;
  let riskSurcharges = 0;
  for (const item of items) {
    const count = counts.get(item.type)!;
    const itemBase = itemGroupBasePremium(item.type, count) / count;
    basePremium += itemBase;
    riskSurcharges += curseRiskSurcharge(item, itemBase);
    riskSurcharges += highEnchantmentRiskSurcharge(item, itemBase);
  }
  return { basePremium, riskSurcharges };
}

function quote({ items }: Quote, yearsWithMHPCO: number, isFollowUp: boolean) {
  const { basePremium, riskSurcharges } = itemPremiumTotals(items);
  const discount = loyaltyDiscount(yearsWithMHPCO, basePremium);
  const followUpDiscount = followUpContractDiscount(isFollowUp, basePremium);
  const total = basePremium + riskSurcharges + initialAssessmentSurcharge(basePremium) - discount - followUpDiscount + PROCESSING_FEE;
  return { premium: roundPremiumInOfficeFavor(total) };
}

function policyPayoutCap(items: Item[]) {
  const insuranceSum = items.reduce((sum, { type }) => sum + (componentTypes.has(type)
    ? COMPONENT_INSURANCE_VALUE
    : mainItemPrice(type).insuranceValue), 0);
  return insuranceSum * CAP_MULTIPLIER;
}

function payoutAfterDamageDeductible(amount: number) {
  return Math.max(0, amount - DEDUCTIBLE);
}

function reimbursableDamageAmount(amount: number, enchantment: number | undefined) {
  // High enchantment overrides full reimbursement, even for dragon material.
  return (enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL
    ? amount * REDUCED_REIMBURSEMENT_RATE
    : amount;
}

function takeNextInsuredItem(unmatchedItems: Item[], itemType: string) {
  const index = unmatchedItems.findIndex(item => item.type === itemType);
  if (index < 0) throw new Error(`No unused insured item of type ${itemType}`);
  return unmatchedItems.splice(index, 1)[0];
}

function assertNonNegativeDamageAmount({ itemType, amount }: Damage) {
  if (amount < 0) throw new Error(`Negative damage amount for ${itemType}: ${amount}`);
}

function payoutBeforePolicyCap(damages: Damage[], items: Item[]) {
  const unmatchedItems = [...items];
  return damages.reduce((total, damage) => {
    assertNonNegativeDamageAmount(damage);
    const { itemType, amount } = damage;
    const insuredItem = takeNextInsuredItem(unmatchedItems, itemType);
    const reimbursable = reimbursableDamageAmount(amount, insuredItem.enchantment);
    return total + payoutAfterDamageDeductible(reimbursable);
  }, 0);
}

function roundPayoutInOfficeFavor(unroundedPayout: number) {
  return Math.floor(unroundedPayout);
}

type Policy = { items: Item[]; remainingCap: number };

function settleAgainstPolicyCap(requestedPayout: number, remainingCap: number) {
  const payout = Math.min(requestedPayout, remainingCap);
  return { payout, remainingCap: remainingCap - payout };
}

function claim(step: Claim, policy: Policy) {
  const requested = roundPayoutInOfficeFavor(payoutBeforePolicyCap(step.incident.damages, policy.items));
  const settlement = settleAgainstPolicyCap(requested, policy.remainingCap);
  policy.remainingCap = settlement.remainingCap;
  return settlement;
}

export function runScenario(scenario: Scenario) {
  const policies = new Map<number, Policy>();
  return { results: scenario.steps.map((step, index) => {
    if ("incident" in step) {
      const policy = policies.get(step.policy);
      if (!policy) throw new Error(`Unknown policy step: ${step.policy}`);
      return claim(step, policy);
    }
    const result = quote(step, scenario.customer?.yearsWithMHPCO ?? 0, policies.size > 0);
    policies.set(index, { items: step.items, remainingCap: policyPayoutCap(step.items) });
    return result;
  }) };
}
