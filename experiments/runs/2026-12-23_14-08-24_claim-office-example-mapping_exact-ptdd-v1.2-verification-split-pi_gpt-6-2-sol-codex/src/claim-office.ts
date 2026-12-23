const PROCESSING_FEE = 5;
const PERCENT_SCALE = 100;

export interface Item { type: string; material?: string; enchantment?: number; cursed?: boolean }

export interface Quote { op: 'quote'; items: Item[] }

interface Damage { itemType: string; amount: number }

export interface Claim { op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] } }

export interface Scenario { customer: { yearsWithMHPCO: number }; steps: (Quote | Claim)[] }

const PRICE_LIST = new Map(Object.entries({
  sword: { premium: 100, insuranceValue: 1000 },
  amulet: { premium: 60, insuranceValue: 600 },
  staff: { premium: 80, insuranceValue: 800 },
  potion: { premium: 40, insuranceValue: 400 },
  rune: { premium: 25, insuranceValue: 250 },
  moonstone: { premium: 25, insuranceValue: 250 },
}));
const SURCHARGE_ENCHANTMENT = 5;
const ENCHANTMENT_SURCHARGE_RATE = 30;
const CURSE_SURCHARGE_RATE = 50;
const FIRST_ASSESSMENT_RATE = 10;

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const COMPONENT_TYPES = new Set(['rune', 'moonstone']);

function basePremiums(items: Item[]) {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return items.map(({ type }) => COMPONENT_TYPES.has(type) && counts.get(type) === BLOCK_SIZE
    ? BLOCK_PREMIUM / BLOCK_SIZE
    : priceListEntry(type).premium);
}

function priceListEntry(type: string) {
  const entry = PRICE_LIST.get(type);
  if (!entry) throw new Error(`Unknown item type: ${type}`);
  return entry;
}

function itemRiskRate(item: Item) {
  const curse = item.cursed ? CURSE_SURCHARGE_RATE : 0;
  const enchantment = (item.enchantment ?? 0) >= SURCHARGE_ENCHANTMENT ? ENCHANTMENT_SURCHARGE_RATE : 0;
  return curse + enchantment;
}

const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT_RATE = 20;

function quotePremium(items: Item[], yearsWithMHPCO: number, followUp: boolean) {
  const parts = basePremiums(items);
  const base = parts.reduce((sum, part) => sum + part, 0);
  const risk = parts.reduce((sum, part, index) => sum + part * itemRiskRate(items[index]), 0);
  const policyAdjustment = policyRateAdjustment(yearsWithMHPCO, followUp);
  return Math.ceil((base * (PERCENT_SCALE + policyAdjustment) + risk) / PERCENT_SCALE) + PROCESSING_FEE;
}

const FOLLOW_UP_DISCOUNT_RATE = 15;

function policyRateAdjustment(yearsWithMHPCO: number, followUp: boolean) {
  const loyalty = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT_RATE : 0;
  const contractDiscount = followUp ? FOLLOW_UP_DISCOUNT_RATE : 0;
  return FIRST_ASSESSMENT_RATE - loyalty - contractDiscount;
}

const DEDUCTIBLE = 100;
const CAP_MULTIPLIER = 2;

interface Policy { items: Item[]; remainingCap: number }

function openPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, { type }) => sum + priceListEntry(type).insuranceValue, 0);
  return { items, remainingCap: CAP_MULTIPLIER * insuranceSum };
}

const LIMITED_REIMBURSEMENT_ENCHANTMENT = 8;
const LIMITED_REIMBURSEMENT_RATE = 0.5;

function insuredDamage(item: Item, amount: number) {
  const limited = !COMPONENT_TYPES.has(item.type) && (item.enchantment ?? 0) >= LIMITED_REIMBURSEMENT_ENCHANTMENT;
  return limited ? amount * LIMITED_REIMBURSEMENT_RATE : amount;
}

function takeInsuredItem(items: Item[], type: string) {
  const index = items.findIndex(candidate => candidate.type === type);
  if (index < 0) throw new Error(`No insured item available for damage of type: ${type}`);
  const [item] = items.splice(index, 1);
  return item;
}

function validateDamageAmounts(damages: Damage[]) {
  for (const { amount, itemType } of damages) {
    if (amount < 0) throw new Error(`Negative damage amount for ${itemType}`);
  }
}

function matchDamages(items: Item[], damages: Damage[]) {
  const availableItems = [...items];
  return damages.map(damage => ({ item: takeInsuredItem(availableItems, damage.itemType), damage }));
}

function settleClaim(policy: Policy, damages: Damage[]) {
  validateDamageAmounts(damages);
  const total = matchDamages(policy.items, damages).reduce((sum, { item, damage }) => {
    const reimbursement = insuredDamage(item, damage.amount);
    return sum + Math.max(0, reimbursement - DEDUCTIBLE);
  }, 0);
  return payFromPolicy(policy, Math.floor(total));
}

function payFromPolicy(policy: Policy, desiredPayout: number) {
  const payout = Math.min(desiredPayout, policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function runScenario(scenario: Scenario) {
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index) => {
    if (step.op === 'quote') {
      const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, policies.size > 0);
      policies.set(index, openPolicy(step.items));
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Invalid policy reference: ${step.policy}`);
    return settleClaim(policy, step.incident.damages);
  });
  return { results };
}
