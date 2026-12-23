export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Quote {
  op: 'quote';
  items: Item[];
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Claim {
  op: 'claim';
  policy: number;
  incident: { cause: string; damages: Damage[] };
}

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: (Quote | Claim)[];
}

const PROCESSING_FEE = 5;

const FIRST_INSURANCE_RATE = 0.1;
const CURSE_RATE = 0.5;
const HIGH_ENCHANTMENT = 5;
const ENCHANTMENT_RATE = 0.3;

function firstInsuranceSurcharge(policyBasePremium: number): number {
  return policyBasePremium * FIRST_INSURANCE_RATE;
}

function itemCurseSurcharge(item: Item, items: Item[]): number {
  return item.cursed ? itemBasePremium(item, items) * CURSE_RATE : 0;
}

function itemEnchantmentSurcharge(item: Item, items: Item[]): number {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT
    ? itemBasePremium(item, items) * ENCHANTMENT_RATE : 0;
}

const LOYALTY_YEARS = 2;
const LOYALTY_RATE = 0.2;

function loyaltyDiscount(yearsWithMHPCO: number, policyBasePremium: number): number {
  return yearsWithMHPCO >= LOYALTY_YEARS ? policyBasePremium * LOYALTY_RATE : 0;
}

const FOLLOW_UP_RATE = 0.15;

function followUpDiscount(isFollowUp: boolean, policyBasePremium: number): number {
  return isFollowUp ? policyBasePremium * FOLLOW_UP_RATE : 0;
}

function roundPremiumInOfficeFavor(unroundedPremium: number): number {
  return Math.ceil(unroundedPremium);
}

function quote({ items }: Quote, yearsWithMHPCO: number, isFollowUp: boolean) {
  const policyBasePremium = items.reduce((total, item) => total + itemBasePremium(item, items), 0);
  const curseSurcharge = items.reduce((total, item) => total + itemCurseSurcharge(item, items), 0);
  const enchantmentSurcharge = items.reduce((total, item) => total + itemEnchantmentSurcharge(item, items), 0);
  const unroundedPremium = policyBasePremium + firstInsuranceSurcharge(policyBasePremium)
    + curseSurcharge + enchantmentSurcharge + PROCESSING_FEE
    - loyaltyDiscount(yearsWithMHPCO, policyBasePremium)
    - followUpDiscount(isFollowUp, policyBasePremium);
  return { premium: roundPremiumInOfficeFavor(unroundedPremium) };
}

const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_ENCHANTMENT = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;
const CAP_MULTIPLIER = 2;

function policyInsuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + catalogueEntry(item.type).insuredValue, 0);
}

function policyPayoutCap(items: Item[]): number {
  return policyInsuranceSum(items) * CAP_MULTIPLIER;
}

function reimbursedDamageAmount(amount: number, enchantment: Item['enchantment']): number {
  const reduced = (enchantment ?? 0) >= REDUCED_REIMBURSEMENT_ENCHANTMENT;
  return amount * (reduced ? REDUCED_REIMBURSEMENT_RATE : 1);
}

function applyPerItemDeductible(reimbursedAmount: number): number {
  return Math.max(0, reimbursedAmount - DEDUCTIBLE);
}

function perItemReimbursement(amount: number, enchantment: Item['enchantment']): number {
  return applyPerItemDeductible(reimbursedDamageAmount(amount, enchantment));
}

function takeMatchingInsuredItem(unmatchedItems: Item[], itemType: Damage['itemType']): Item {
  const index = unmatchedItems.findIndex(item => item.type === itemType);
  if (index < 0) throw new Error(`No remaining insured item of type: ${itemType}`);
  const [item] = unmatchedItems.splice(index, 1);
  return item;
}

function assertNonNegativeDamageAmount(amount: number): void {
  if (amount < 0) throw new Error(`Damage amount cannot be negative: ${amount}`);
}

function roundPayoutInOfficeFavor(unroundedPayout: number): number {
  return Math.floor(unroundedPayout);
}

function applyRemainingPolicyCap(roundedPayout: number, remainingCap: number) {
  const payout = Math.min(remainingCap, roundedPayout);
  return { payout, remainingCap: remainingCap - payout };
}

interface Policy {
  items: Item[];
  remainingCap: number;
}

function settleClaim(step: Claim, policy: Policy) {
  const unmatchedItems = [...policy.items];
  const unroundedPayout = step.incident.damages.reduce((sum, damage) => {
    assertNonNegativeDamageAmount(damage.amount);
    const item = takeMatchingInsuredItem(unmatchedItems, damage.itemType);
    return sum + perItemReimbursement(damage.amount, item.enchantment);
  }, 0);
  const settlement = applyRemainingPolicyCap(roundPayoutInOfficeFavor(unroundedPayout), policy.remainingCap);
  policy.remainingCap = settlement.remainingCap;
  return settlement;
}

export function runScenario(scenario: Scenario) {
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index) => {
    if (step.op === 'quote') {
      const result = quote(step, scenario.customer.yearsWithMHPCO, policies.size > 0);
      policies.set(index, { items: step.items, remainingCap: policyPayoutCap(step.items) });
      return result;
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Unknown policy step: ${step.policy}`);
    return settleClaim(step, policy);
  });
  return { results };
}

const COMPONENT_BASE_PREMIUM = 25;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;

function itemBasePremium(item: Item, items: Item[]): number {
  const entry = catalogueEntry(item.type);
  return entry.isComponent && hasComponentBlock(item.type, items)
    ? COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE : entry.basePremium;
}

function hasComponentBlock(type: string, items: Item[]): boolean {
  return items.filter(item => item.type === type).length === COMPONENT_BLOCK_SIZE;
}

const COMPONENT_INSURED_VALUE = 250;

const ITEM_CATALOGUE = new Map(Object.entries({
  sword: { basePremium: 100, insuredValue: 1000, isComponent: false },
  amulet: { basePremium: 60, insuredValue: 600, isComponent: false },
  staff: { basePremium: 80, insuredValue: 800, isComponent: false },
  potion: { basePremium: 40, insuredValue: 400, isComponent: false },
  rune: { basePremium: COMPONENT_BASE_PREMIUM, insuredValue: COMPONENT_INSURED_VALUE, isComponent: true },
  moonstone: { basePremium: COMPONENT_BASE_PREMIUM, insuredValue: COMPONENT_INSURED_VALUE, isComponent: true },
}));

function catalogueEntry(type: string) {
  const entry = ITEM_CATALOGUE.get(type);
  if (entry === undefined) throw new Error(`Unknown item type: ${type}`);
  return entry;
}

export function basePremium(type: string): number {
  return catalogueEntry(type).basePremium;
}
