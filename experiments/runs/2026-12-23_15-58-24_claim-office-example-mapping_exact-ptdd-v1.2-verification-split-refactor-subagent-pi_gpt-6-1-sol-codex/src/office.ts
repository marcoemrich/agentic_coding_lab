export type Item = { type: string; material?: string; enchantment?: number; cursed?: boolean };
export type Damage = { itemType: string; amount: number };
export type Quote = { op: 'quote'; items: Item[] };
export type Claim = { op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] } };
export type Scenario = { customer: { yearsWithMHPCO: number }; steps: (Quote | Claim)[] };
export type Result = { premium: number } | { payout: number; remainingCap: number };
const processingFee = 5;

const basePremiums: Record<string, number> = { sword: 100, amulet: 60, staff: 80, potion: 40, rune: 25, moonstone: 25 };
function assertKnownItemTypes(items: Item[]): void {
  for (const item of items) {
    if (!Object.hasOwn(basePremiums, item.type)) throw new Error(`Unknown item type: ${item.type}`);
  }
}

const initialAssessmentRate = 0.1;

const componentTypes = ['rune', 'moonstone'];
const blockSize = 3;
const blockPremium = 60;

function qualifiesForComponentBlock(item: Item, items: Item[]): boolean {
  return componentTypes.includes(item.type)
    && items.filter(other => other.type === item.type).length === blockSize;
}

function itemBasePremium(item: Item, items: Item[]): number {
  if (qualifiesForComponentBlock(item, items)) return blockPremium / blockSize;
  return basePremiums[item.type];
}

function policyBasePremium(items: Item[]): number {
  return items.reduce((sum, item) => sum + itemBasePremium(item, items), 0);
}

function firstInsuranceSurcharge(basePremium: number): number {
  return basePremium * initialAssessmentRate;
}

function curseSurcharge(item: Item, basePremium: number): number {
  const curseRate = 0.5;
  return item.cursed ? basePremium * curseRate : 0;
}

function enchantmentSurcharge(item: Item, basePremium: number): number {
  const highEnchantmentThreshold = 5;
  const enchantmentRate = 0.3;
  return (item.enchantment ?? 0) >= highEnchantmentThreshold ? basePremium * enchantmentRate : 0;
}

function loyaltyDiscount(basePremium: number, yearsWithMHPCO: number): number {
  const loyaltyYears = 2;
  const loyaltyRate = 0.2;
  return yearsWithMHPCO >= loyaltyYears ? basePremium * loyaltyRate : 0;
}

function followUpDiscount(basePremium: number, previousQuotes: number): number {
  const followUpRate = 0.15;
  return previousQuotes > 0 ? basePremium * followUpRate : 0;
}

function finalPremium(premiumBeforeFee: number): number {
  return Math.ceil(premiumBeforeFee + processingFee);
}

function itemRiskSurcharges(items: Item[]): number {
  return items.reduce((sum, item) => {
    const itemBase = itemBasePremium(item, items);
    return sum + curseSurcharge(item, itemBase) + enchantmentSurcharge(item, itemBase);
  }, 0);
}

function quotePremium(items: Item[], yearsWithMHPCO: number, previousQuotes: number): number {
  assertKnownItemTypes(items);
  const base = policyBasePremium(items);
  const risk = itemRiskSurcharges(items);
  return finalPremium(base + risk + firstInsuranceSurcharge(base) - loyaltyDiscount(base, yearsWithMHPCO) - followUpDiscount(base, previousQuotes));
}

const insuranceValues: Record<string, number> = { sword: 1000, amulet: 600, rune: 250, staff: 800, potion: 400, moonstone: 250 };
const capMultiplier = 2;
const deductible = 100;
type Policy = { items: Item[]; remainingCap: number };

function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + insuranceValues[item.type], 0);
}

function initialPolicyCap(items: Item[]): number {
  return insuranceSum(items) * capMultiplier;
}

function damageReimbursement(item: Item, amount: number): number {
  const reducedReimbursementThreshold = 8;
  const reducedReimbursementRate = 0.5;
  const rate = (item.enchantment ?? 0) >= reducedReimbursementThreshold ? reducedReimbursementRate : 1;
  return amount * rate;
}

function finalPayout(afterDeductibles: number): number {
  return Math.floor(afterDeductibles);
}

function afterDamageDeductible(reimbursement: number): number {
  return Math.max(0, reimbursement - deductible);
}

function damageEventSettlement(item: Item, amount: number): number {
  return afterDamageDeductible(damageReimbursement(item, amount));
}

function matchInsuredDamages(items: Item[], damages: Damage[]): { item: Item; amount: number }[] {
  const availableItems = [...items];
  return damages.map(damage => {
    const index = availableItems.findIndex(item => item.type === damage.itemType);
    if (index < 0) throw new Error(`Damage exceeds insured items: ${damage.itemType}`);
    const [item] = availableItems.splice(index, 1);
    return { item, amount: damage.amount };
  });
}

function assertNonNegativeDamageAmounts(damages: Damage[]): void {
  if (damages.some(damage => damage.amount < 0)) throw new Error('Damage amount must not be negative');
}

function claimPayout(items: Item[], damages: Damage[]): number {
  assertNonNegativeDamageAmounts(damages);
  const insuredDamages = matchInsuredDamages(items, damages);
  const afterDeductibles = insuredDamages.reduce((sum, damage) => sum + damageEventSettlement(damage.item, damage.amount), 0);
  return finalPayout(afterDeductibles);
}

function capLimitedPayout(requestedPayout: number, remainingCap: number): number {
  return Math.min(requestedPayout, remainingCap);
}

function processClaim(policy: Policy, claim: Claim): Result {
  const payout = capLimitedPayout(claimPayout(policy.items, claim.incident.damages), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function runScenario(scenario: Scenario): { results: Result[] } {
  let previousQuotes = 0;
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index): Result => {
    if (step.op === 'claim') return processClaim(policies.get(step.policy)!, step);
    const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, previousQuotes);
    previousQuotes++;
    policies.set(index, { items: step.items, remainingCap: initialPolicyCap(step.items) });
    return { premium };
  });
  return { results };
}
