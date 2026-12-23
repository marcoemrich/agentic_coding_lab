export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}
export interface Damage { itemType: string; amount: number }
export type Step = { op: 'quote'; items: Item[] } | {
  op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] };
};
export interface Scenario { customer: { yearsWithMHPCO: number }; steps: Step[] }
export interface Result { premium?: number; payout?: number; remainingCap?: number }
const PROCESSING_FEE = 5;
const BASE_PREMIUMS: Record<string, number> = { sword: 100, amulet: 60, staff: 80, potion: 40, rune: 25, moonstone: 25 };
const INITIAL_ASSESSMENT_RATE = 0.1;
const FOLLOW_UP_RATE = 0.15;
const LOYALTY_YEARS = 2;
const LOYALTY_RATE = 0.2;
const CURSE_RATE = 0.5;
const HIGH_ENCHANTMENT = 5;
const ENCHANTMENT_RATE = 0.3;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
function catalogueBasePremium(type: string): number {
  if (!Object.hasOwn(BASE_PREMIUMS, type)) throw new Error(`Unknown item type: ${type}`);
  return BASE_PREMIUMS[type];
}

function basePremiumForQuantity(type: string, quantity: number): number {
  const unitPremium = catalogueBasePremium(type);
  const block = (type === 'rune' || type === 'moonstone') && quantity === BLOCK_SIZE;
  return block ? BLOCK_PREMIUM : quantity * unitPremium;
}

function policyBasePremium(items: Item[]): number {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
  let base = 0;
  for (const [type, count] of counts) {
    base += basePremiumForQuantity(type, count);
  }
  return base;
}

function curseSurcharge(items: Item[]): number {
  return items.reduce((sum, item) => sum + (item.cursed ? BASE_PREMIUMS[item.type] * CURSE_RATE : 0), 0);
}

function enchantmentSurcharge(items: Item[]): number {
  return items.reduce((sum, item) => sum + ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT ? BASE_PREMIUMS[item.type] * ENCHANTMENT_RATE : 0), 0);
}

function loyaltyDiscount(policyBase: number, years: number): number {
  return years >= LOYALTY_YEARS ? policyBase * LOYALTY_RATE : 0;
}

function followUpDiscount(policyBase: number, previousContracts: number): number {
  return previousContracts > 0 ? policyBase * FOLLOW_UP_RATE : 0;
}

function quotePremium(items: Item[], years: number, previousContracts: number): number {
  const base = policyBasePremium(items);
  return Math.ceil(base + curseSurcharge(items) + enchantmentSurcharge(items) + base * INITIAL_ASSESSMENT_RATE - loyaltyDiscount(base, years) - followUpDiscount(base, previousContracts) + PROCESSING_FEE);
}

const INSURANCE_VALUES: Record<string, number> = { sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250 };
const CAP_MULTIPLIER = 2;
const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;
function policyInsuranceCap(items: Item[]): number {
  return items.reduce((sum, item) => sum + INSURANCE_VALUES[item.type], 0) * CAP_MULTIPLIER;
}

function reimbursementRate(item: Item): number {
  return (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL ? REDUCED_REIMBURSEMENT_RATE : 1;
}

function requireNonNegativeDamageAmount(amount: number): void {
  if (amount < 0) throw new Error('Damage amount must not be negative');
}

function damagePayout(item: Item, amount: number): number {
  requireNonNegativeDamageAmount(amount);
  return Math.max(0, amount * reimbursementRate(item) - DEDUCTIBLE);
}

function matchCoveredDamages(items: Item[], damages: Damage[]): { item: Item; amount: number }[] {
  const available = [...items];
  return damages.map(damage => {
    const index = available.findIndex(item => item.type === damage.itemType);
    if (index < 0) throw new Error(`Damage exceeds policy coverage: ${damage.itemType}`);
    const [item] = available.splice(index, 1);
    return { item, amount: damage.amount };
  });
}

function claimPayout(items: Item[], damages: Damage[]): number {
  const coveredDamages = matchCoveredDamages(items, damages);
  const rawPayout = coveredDamages.reduce((sum, damage) => sum + damagePayout(damage.item, damage.amount), 0);
  return Math.floor(rawPayout);
}

interface Policy { items: Item[]; remainingCap: number }
function settleClaim(policy: Policy, requestedPayout: number): Result {
  const payout = Math.min(policy.remainingCap, requestedPayout);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function runScenario(scenario: Scenario): { results: Result[] } {
  let contracts = 0;
  const policies = new Map<number, Policy>();
  return { results: scenario.steps.map((step, index) => {
    if (step.op === 'quote') {
      const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, contracts);
      contracts += 1;
      policies.set(index, { items: step.items, remainingCap: policyInsuranceCap(step.items) });
      return { premium };
    }
    const policy = policies.get(step.policy)!;
    return settleClaim(policy, claimPayout(policy.items, step.incident.damages));
  }) };
}
