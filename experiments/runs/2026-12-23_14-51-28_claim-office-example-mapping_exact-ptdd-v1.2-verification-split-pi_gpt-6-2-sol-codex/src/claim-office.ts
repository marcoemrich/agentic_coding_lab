export type Item = {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
};

export type Quote = { op: "quote"; items: Item[] };
export type Damage = { itemType: string; amount: number };
export type Claim = { op: "claim"; policy: number; incident: { cause: string; damages: Damage[] } };
export type Scenario = { customer: { yearsWithMHPCO: number }; steps: (Quote | Claim)[] };

type ClaimResult = { payout: number; remainingCap: number };
type Result = { premium: number } | ClaimResult;

const DEDUCTIBLE = 100;
const REIMBURSEMENT_ENCHANTMENT = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;
const CAP_MULTIPLIER = 2;

const PROCESSING_FEE = 5;
const PERCENT = 100;
const CURSE_RATE = 50;
const HIGH_ENCHANTMENT = 5;
const ENCHANTMENT_RATE = 30;
const FIRST_INSURANCE_RATE = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_RATE = 20;
const FOLLOW_UP_RATE = 15;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
type CatalogueEntry = { basePremium: number; insuranceValue: number; component?: boolean };
const CATALOGUE = new Map<string, CatalogueEntry>(Object.entries({
  sword: { basePremium: 100, insuranceValue: 1000 },
  amulet: { basePremium: 60, insuranceValue: 600 },
  staff: { basePremium: 80, insuranceValue: 800 },
  potion: { basePremium: 40, insuranceValue: 400 },
  rune: { basePremium: 25, insuranceValue: 250, component: true },
  moonstone: { basePremium: 25, insuranceValue: 250, component: true },
}));

function listedItem(type: string): CatalogueEntry {
  const entry = CATALOGUE.get(type);
  if (!entry) throw new Error(`Unknown item type: ${type}`);
  return entry;
}

function itemBasePremiums(items: Item[]): number[] {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return items.map(({ type }) => {
    const entry = listedItem(type);
    return entry.component && counts.get(type) === BLOCK_SIZE
      ? BLOCK_PREMIUM / BLOCK_SIZE
      : entry.basePremium;
  });
}

function itemRiskRate(item: Item): number {
  const curse = item.cursed ? CURSE_RATE : 0;
  const enchantment = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT ? ENCHANTMENT_RATE : 0;
  return curse + enchantment;
}

function contractRate(yearsWithMHPCO: number, followUp: boolean): number {
  const loyalty = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_RATE : 0;
  const followUpDiscount = followUp ? FOLLOW_UP_RATE : 0;
  return PERCENT + FIRST_INSURANCE_RATE - loyalty - followUpDiscount;
}

function quotePremium(items: Item[], yearsWithMHPCO: number, followUp: boolean): number {
  const prices = itemBasePremiums(items);
  const base = prices.reduce((sum, price) => sum + price, 0);
  const risk = items.reduce((sum, item, index) => sum + itemRiskRate(item) * prices[index], 0);
  return Math.ceil((base * contractRate(yearsWithMHPCO, followUp) + risk) / PERCENT + PROCESSING_FEE);
}

function initialCap(items: Item[]): number {
  const insuranceSum = items.reduce((total, item) => total + listedItem(item.type).insuranceValue, 0);
  return insuranceSum * CAP_MULTIPLIER;
}

type Policy = { items: Item[]; remainingCap: number };

function matchDamages(items: Item[], damages: Damage[]): { item: Item; amount: number }[] {
  const availableItems = [...items];
  return damages.map(({ itemType, amount }) => {
    if (amount < 0) throw new Error(`Negative damage amount for ${itemType}: ${amount}`);
    const matchingIndex = availableItems.findIndex((item) => item.type === itemType);
    if (matchingIndex < 0) throw new Error(`No remaining insured item for damage type: ${itemType}`);
    const [item] = availableItems.splice(matchingIndex, 1);
    return { item, amount };
  });
}

function reimburseDamage(item: Item, amount: number): number {
  if ((item.enchantment ?? 0) >= REIMBURSEMENT_ENCHANTMENT) {
    return amount * HIGH_ENCHANTMENT_REIMBURSEMENT;
  }
  // Dragon material and standard coverage both reimburse the full amount.
  return amount;
}

function payoutBeforeCap(item: Item, amount: number): number {
  return Math.max(0, reimburseDamage(item, amount) - DEDUCTIBLE);
}

function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  const requestedPayout = matchDamages(policy.items, damages)
    .reduce((sum, { item, amount }) => sum + payoutBeforeCap(item, amount), 0);
  const cap = policy.remainingCap;
  const payout = Math.min(Math.floor(requestedPayout), cap);
  return { payout, remainingCap: cap - payout };
}

export function runScenario(scenario: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index): Result => {
    if (step.op === "quote") {
      const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, policies.size > 0);
      policies.set(index, { items: step.items, remainingCap: initialCap(step.items) });
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Unknown policy: ${step.policy}`);
    const result = settleClaim(policy, step.incident.damages);
    policy.remainingCap = result.remainingCap;
    return result;
  });
  return { results };
}
