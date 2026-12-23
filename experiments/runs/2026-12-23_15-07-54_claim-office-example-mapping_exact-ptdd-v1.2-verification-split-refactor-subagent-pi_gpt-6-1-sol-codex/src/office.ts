export type Item = { type: string; material?: string; enchantment?: number; cursed?: boolean };
export type Damage = { itemType: string; amount: number };
export type QuoteStep = { op: 'quote'; items: Item[] };
export type ClaimStep = { op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] } };
export type Scenario = { customer: { yearsWithMHPCO: number }; steps: (QuoteStep | ClaimStep)[] };
export type Result = { premium: number } | { payout: number; remainingCap: number };
function mainItemBasePremium(type: string): number {
  const premiums: Record<string, number> = { sword: 100, amulet: 60, staff: 80, potion: 40 };
  if (!Object.hasOwn(premiums, type)) throw new Error(`Unknown item type: ${type}`);
  return premiums[type];
}

function componentBasePremium(alikeCount: number): number {
  const componentPremium = 25;
  const blockSize = 3;
  const blockPremium = 60;
  return alikeCount === blockSize ? blockPremium / blockSize : componentPremium;
}

function itemBasePremium(item: Item, alikeCount: number): number {
  if (item.type === 'rune' || item.type === 'moonstone') return componentBasePremium(alikeCount);
  return mainItemBasePremium(item.type);
}

type PricedItem = { item: Item; basePremium: number };

function priceItems(items: Item[]): PricedItem[] {
  return items.map(item => ({
    item,
    basePremium: itemBasePremium(item, items.filter(other => other.type === item.type).length),
  }));
}

function basePremium(items: PricedItem[]): number {
  return items.reduce((sum, item) => sum + item.basePremium, 0);
}

function initialAssessmentSurcharge(base: number): number {
  const firstAssessment = 0.1;
  return base * firstAssessment;
}

function cursedRiskSurcharge(items: PricedItem[]): number {
  const cursedRisk = 0.5;
  return items.reduce((sum, { item, basePremium }) => sum + (item.cursed ? basePremium * cursedRisk : 0), 0);
}

function enchantedRiskSurcharge(items: PricedItem[]): number {
  const highEnchantment = 5;
  const enchantedRisk = 0.3;
  return items.reduce((sum, { item, basePremium }) => sum + ((item.enchantment ?? 0) >= highEnchantment ? basePremium * enchantedRisk : 0), 0);
}

function loyaltyDiscount(base: number, yearsWithMHPCO: number): number {
  const loyaltyYears = 2;
  const loyaltyRate = 0.2;
  return yearsWithMHPCO >= loyaltyYears ? base * loyaltyRate : 0;
}

function followUpContractDiscount(base: number, previousContracts: number): number {
  const followUpRate = 0.15;
  return previousContracts > 0 ? base * followUpRate : 0;
}

function finalizePremium(modifiedPremium: number): number {
  const processingFee = 5;
  return Math.ceil(modifiedPremium + processingFee);
}

function quotePremium(base: number, items: PricedItem[], years: number, previousContracts: number): number {
  return finalizePremium(base + cursedRiskSurcharge(items) + enchantedRiskSurcharge(items) + initialAssessmentSurcharge(base) - loyaltyDiscount(base, years) - followUpContractDiscount(base, previousContracts));
}

type Policy = { items: Item[]; remainingCap: number };
function itemInsuranceValue(type: string): number {
  const values: Record<string, number> = { sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250 };
  if (!Object.hasOwn(values, type)) throw new Error(`Unknown item type: ${type}`);
  return values[type];
}

function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + itemInsuranceValue(item.type), 0);
}

function createPolicy(items: Item[]): Policy {
  const capMultiplier = 2;
  return { items, remainingCap: insuranceSum(items) * capMultiplier };
}

function payoutAfterDeductible(amount: number): number {
  const deductible = 100;
  return Math.max(0, amount - deductible);
}

function reimbursementAmount(item: Item | undefined, damageAmount: number): number {
  const reducedReimbursementEnchantment = 8;
  const highEnchantmentReimbursementRate = 0.5;
  const reimbursementRate = (item?.enchantment ?? 0) >= reducedReimbursementEnchantment ? highEnchantmentReimbursementRate : 1;
  return damageAmount * reimbursementRate;
}

function insuredItemForDamage(items: Item[], damage: Damage): Item {
  const index = items.findIndex(item => item.type === damage.itemType);
  if (index < 0) throw new Error(`Item not insured or excess damage entries: ${damage.itemType}`);
  return items.splice(index, 1)[0];
}

function matchInsuredOccurrences(items: Item[], damages: Damage[]): { item: Item; damage: Damage }[] {
  const availableItems = [...items];
  return damages.map(damage => ({ item: insuredItemForDamage(availableItems, damage), damage }));
}

function validateDamageAmounts(damages: Damage[]): void {
  if (damages.some(damage => damage.amount < 0)) throw new Error('Damage amount must not be negative');
}

function claimValuation(items: Item[], damages: Damage[]): number {
  validateDamageAmounts(damages);
  return matchInsuredOccurrences(items, damages).reduce((sum, { item, damage }) =>
    sum + payoutAfterDeductible(reimbursementAmount(item, damage.amount)), 0);
}

function finalClaimPayout(claimValue: number, remainingCap: number): number {
  return Math.floor(Math.min(remainingCap, claimValue));
}

function settleClaim(policy: Policy, claimValue: number): Result {
  const payout = finalClaimPayout(claimValue, policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

function processClaim(policy: Policy, step: ClaimStep): Result {
  return settleClaim(policy, claimValuation(policy.items, step.incident.damages));
}

export function runScenario(input: Scenario): { results: Result[] } {
  let previousContracts = 0;
  const policies = new Map<number, Policy>();
  return { results: input.steps.map((step, index) => {
    if (step.op === 'claim') return processClaim(policies.get(step.policy)!, step);
    const items = priceItems(step.items);
    const base = basePremium(items);
    const premium = quotePremium(base, items, input.customer.yearsWithMHPCO, previousContracts);
    policies.set(index, createPolicy(step.items));
    previousContracts += 1;
    return { premium };
  }) };
}
