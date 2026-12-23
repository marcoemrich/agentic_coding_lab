export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}
export interface Damage { itemType: string; amount: number }
export interface Quote { op: 'quote'; items: Item[] }
export interface Claim {
  op: 'claim';
  policy: number;
  incident: { cause: string; damages: Damage[] };
}
export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: (Quote | Claim)[];
}
export interface Result { premium?: number; payout?: number; remainingCap?: number }
const PROCESSING_FEE = 5;
const BASE_PREMIUMS: Record<string, number> = {
  sword: 100, amulet: 60, staff: 80, potion: 40, rune: 25, moonstone: 25,
};
const INITIAL_ASSESSMENT_RATE = 0.1;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;
function isComponentType(itemType: string): boolean {
  return itemType === 'rune' || itemType === 'moonstone';
}
function qualifiesForComponentBlock(item: Item, items: Item[]): boolean {
  const alikeCount = items.filter(other => other.type === item.type).length;
  return isComponentType(item.type) && alikeCount === COMPONENT_BLOCK_SIZE;
}
function listedBasePremium(itemType: string): number {
  if (!Object.hasOwn(BASE_PREMIUMS, itemType)) throw new Error(`Unknown item type: ${itemType}`);
  return BASE_PREMIUMS[itemType];
}
function itemBasePremium(item: Item, items: Item[]): number {
  const listedPremium = listedBasePremium(item.type);
  return qualifiesForComponentBlock(item, items)
    ? COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE
    : listedPremium;
}
function catalogueBasePremium(items: Item[]): number {
  return items.reduce((sum, item) => sum + itemBasePremium(item, items), 0);
}
const CURSE_RATE = 0.5;
function curseSurcharge(items: Item[]): number {
  return items.reduce((sum, item) =>
    sum + (item.cursed ? itemBasePremium(item, items) * CURSE_RATE : 0), 0);
}
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_RATE = 0.3;
function enchantmentSurcharge(items: Item[]): number {
  return items.reduce((sum, item) => sum + ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL
    ? itemBasePremium(item, items) * HIGH_ENCHANTMENT_RATE : 0), 0);
}
function initialAssessmentSurcharge(policyBasePremium: number): number {
  return policyBasePremium * INITIAL_ASSESSMENT_RATE;
}
const LOYALTY_YEARS = 2;
const LOYALTY_RATE = 0.2;
function loyaltyDiscount(policyBasePremium: number, yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= LOYALTY_YEARS ? policyBasePremium * LOYALTY_RATE : 0;
}
const FOLLOW_UP_RATE = 0.15;
function followUpDiscount(policyBasePremium: number, previousContracts: number): number {
  return previousContracts > 0 ? policyBasePremium * FOLLOW_UP_RATE : 0;
}
function premiumRoundedInOfficeFavor(amount: number): number {
  return Math.ceil(amount);
}
function quotePremium(items: Item[], yearsWithMHPCO: number, previousContracts: number): number {
  const base = catalogueBasePremium(items);
  return premiumRoundedInOfficeFavor(base + curseSurcharge(items) + enchantmentSurcharge(items)
    + initialAssessmentSurcharge(base) - loyaltyDiscount(base, yearsWithMHPCO)
    - followUpDiscount(base, previousContracts) + PROCESSING_FEE);
}
const DEDUCTIBLE = 100;
function payoutAfterDeductible(amount: number): number {
  return Math.max(0, amount - DEDUCTIBLE);
}
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;
function reimbursableDamage(item: Item | undefined, amount: number): number {
  const rate = (item?.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL ? REDUCED_REIMBURSEMENT_RATE : 1;
  return amount * rate;
}
function takeInsuredItemForDamage(unmatchedItems: Item[], itemType: string): Item {
  const index = unmatchedItems.findIndex(insured => insured.type === itemType);
  if (index < 0) throw new Error(`No insured item available for ${itemType}`);
  const [item] = unmatchedItems.splice(index, 1);
  return item;
}
function assertNonNegativeDamageAmount(amount: number): void {
  if (amount < 0) throw new Error('Damage amount must not be negative');
}
function allocateInsuredDamages(items: Item[], damages: Damage[]): { item: Item; amount: number }[] {
  const unmatchedItems = [...items];
  return damages.map(damage => {
    assertNonNegativeDamageAmount(damage.amount);
    const item = takeInsuredItemForDamage(unmatchedItems, damage.itemType);
    return { item, amount: damage.amount };
  });
}
function damagePayoutBeforeRounding(item: Item, amount: number): number {
  return payoutAfterDeductible(reimbursableDamage(item, amount));
}
function claimPayout(items: Item[], damages: Damage[]): number {
  return allocateInsuredDamages(items, damages).reduce((sum, damage) =>
    sum + damagePayoutBeforeRounding(damage.item, damage.amount), 0);
}
const INSURANCE_VALUES: Record<string, number> = {
  sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250,
};
function policyInsuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + INSURANCE_VALUES[item.type], 0);
}
const POLICY_CAP_MULTIPLIER = 2;
function initialPolicyCap(items: Item[]): number {
  return policyInsuranceSum(items) * POLICY_CAP_MULTIPLIER;
}
function payoutRoundedInOfficeFavor(amount: number): number {
  return Math.floor(amount);
}
function applyRemainingPolicyCap(requestedPayout: number, remainingCap: number): { payout: number; remainingCap: number } {
  const payout = payoutRoundedInOfficeFavor(Math.min(remainingCap, requestedPayout));
  return { payout, remainingCap: remainingCap - payout };
}
export function runScenario(scenario: Scenario): { results: Result[] } {
  let previousContracts = 0;
  const remainingCaps = new Map<number, number>();
  return { results: scenario.steps.map((step, index) => {
    if (step.op === 'claim') {
      const policy = scenario.steps[step.policy] as Quote;
      const settlement = applyRemainingPolicyCap(
        claimPayout(policy.items, step.incident.damages), remainingCaps.get(step.policy)!,
      );
      remainingCaps.set(step.policy, settlement.remainingCap);
      return settlement;
    }
    remainingCaps.set(index, initialPolicyCap(step.items));
    const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, previousContracts);
    previousContracts += 1;
    return { premium };
  }) };
}
