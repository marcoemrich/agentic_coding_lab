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
type Result = { premium: number } | { payout: number; remainingCap: number };

const PROCESSING_FEE = 5;

const ASSESSMENT_RATE = 110;
const PERCENT = 100;
type PriceListEntry = { basePremium: number; insuranceValue: number; component?: true };
const priceList: Record<string, PriceListEntry> = {
  sword: { basePremium: 100, insuranceValue: 1000 },
  amulet: { basePremium: 60, insuranceValue: 600 },
  staff: { basePremium: 80, insuranceValue: 800 },
  potion: { basePremium: 40, insuranceValue: 400 },
  rune: { basePremium: 25, insuranceValue: 250, component: true },
  moonstone: { basePremium: 25, insuranceValue: 250, component: true },
};

function priceListEntry(type: string): PriceListEntry {
  if (!Object.hasOwn(priceList, type)) throw new Error(`Unknown item type: ${type}`);
  return priceList[type];
}

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

function itemBasePremium(item: Item, items: Item[]): number {
  const entry = priceListEntry(item.type);
  if (entry.component && items.filter(other => other.type === item.type).length === BLOCK_SIZE) {
    return BLOCK_PREMIUM / BLOCK_SIZE;
  }
  return entry.basePremium;
}

const CURSE_SURCHARGE = 50;
const HIGH_ENCHANTMENT = 5;
const ENCHANTMENT_SURCHARGE = 30;

function riskSurcharge(item: Item): number {
  const curse = item.cursed ? CURSE_SURCHARGE : 0;
  const enchantment = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT ? ENCHANTMENT_SURCHARGE : 0;
  return curse + enchantment;
}

const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 20;

const FOLLOW_UP_DISCOUNT = 15;

function contractAssessmentRate(yearsWithMHPCO: number, isFollowUp: boolean): number {
  const followUpDiscount = isFollowUp ? FOLLOW_UP_DISCOUNT : 0;
  const loyaltyDiscount = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT : 0;
  return ASSESSMENT_RATE - loyaltyDiscount - followUpDiscount;
}

function quotePremium(items: Item[], yearsWithMHPCO: number, isFollowUp: boolean): number {
  const policyRate = contractAssessmentRate(yearsWithMHPCO, isFollowUp);
  const assessed = items.reduce((sum, item) => {
    const rate = policyRate + riskSurcharge(item);
    return sum + itemBasePremium(item, items) * rate;
  }, 0);
  return Math.ceil(assessed / PERCENT) + PROCESSING_FEE;
}

const CAP_MULTIPLIER = 2;
const DEDUCTIBLE = 100;

const LIMITED_REIMBURSEMENT_ENCHANTMENT = 8;
const HALF_REIMBURSEMENT = 0.5;

function reimbursement(item: Item, amount: number): number {
  const limited = (item.enchantment ?? 0) >= LIMITED_REIMBURSEMENT_ENCHANTMENT;
  return limited ? amount * HALF_REIMBURSEMENT : amount;
}

function matchDamage(available: Item[], itemType: string): Item {
  const index = available.findIndex(insured => insured.type === itemType);
  if (index < 0) throw new Error(`Item not insured for this damage: ${itemType}`);
  return available.splice(index, 1)[0];
}

function claimPayout(items: Item[], damages: Damage[]): number {
  const available = [...items];
  const payout = damages.reduce((sum, damage) => {
    if (damage.amount < 0) throw new Error(`Negative damage for item: ${damage.itemType}`);
    const item = matchDamage(available, damage.itemType);
    return sum + Math.max(0, reimbursement(item, damage.amount) - DEDUCTIBLE);
  }, 0);
  return Math.floor(payout);
}

function policyCap(items: Item[]): number {
  return CAP_MULTIPLIER * items.reduce((sum, item) => sum + priceListEntry(item.type).insuranceValue, 0);
}

type Policy = { items: Item[]; remainingCap: number };

function settleClaim(policy: Policy, damages: Damage[]) {
  const payout = Math.min(policy.remainingCap, claimPayout(policy.items, damages));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function runScenario(scenario: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  return { results: scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      const policy = policies.get(step.policy);
      if (!policy) throw new Error(`Unknown policy: ${step.policy}`);
      return settleClaim(policy, step.incident.damages);
    }
    const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, policies.size > 0);
    policies.set(index, { items: step.items, remainingCap: policyCap(step.items) });
    return { premium };
  }) };
}
