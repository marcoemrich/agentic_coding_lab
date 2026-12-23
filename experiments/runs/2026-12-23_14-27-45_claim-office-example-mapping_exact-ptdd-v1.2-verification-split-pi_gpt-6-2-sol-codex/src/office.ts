const PROCESSING_FEE = 5;
const PERCENT = 100;
const FIRST_ASSESSMENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 20;
const FOLLOW_UP_DISCOUNT = 15;
const CURSE_SURCHARGE = 50;
const HIGH_ENCHANTMENT = 5;
const ENCHANTMENT_SURCHARGE = 30;
type PriceListEntry = { basePremium: number; insuranceValue: number; component?: boolean };
const PRICE_LIST = new Map<string, PriceListEntry>(Object.entries({
  sword: { basePremium: 100, insuranceValue: 1000 },
  amulet: { basePremium: 60, insuranceValue: 600 },
  staff: { basePremium: 80, insuranceValue: 800 },
  potion: { basePremium: 40, insuranceValue: 400 },
  rune: { basePremium: 25, insuranceValue: 250, component: true },
  moonstone: { basePremium: 25, insuranceValue: 250, component: true },
}));
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

type Item = { type: string; material?: string; cursed?: boolean; enchantment?: number };
type Quote = { op: 'quote'; items: Item[] };
type Damage = { itemType: string; amount: number };
type Claim = { op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] } };
type Scenario = { customer: { yearsWithMHPCO: number }; steps: (Quote | Claim)[] };

function priceListEntry(type: string) {
  const entry = PRICE_LIST.get(type);
  if (!entry) throw new Error(`Unknown item type: ${type}`);
  return entry;
}

function itemBasePremium(type: string, count: number) {
  const { basePremium, component } = priceListEntry(type);
  return component && count === BLOCK_SIZE ? BLOCK_PREMIUM / BLOCK_SIZE : basePremium;
}

function itemRiskRate(item: Item) {
  const curse = item.cursed ? CURSE_SURCHARGE : 0;
  const enchantment = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT ? ENCHANTMENT_SURCHARGE : 0;
  return curse + enchantment;
}

function policyRate(yearsWithMHPCO: number, isFollowUp: boolean) {
  const loyalty = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT : 0;
  const followUp = isFollowUp ? FOLLOW_UP_DISCOUNT : 0;
  return PERCENT + FIRST_ASSESSMENT - loyalty - followUp;
}

function quotePremium(items: Item[], yearsWithMHPCO: number, isFollowUp: boolean) {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  const priced = items.map(item => ({ item, base: itemBasePremium(item.type, counts.get(item.type) ?? 0) }));
  const base = priced.reduce((sum, entry) => sum + entry.base, 0);
  const risk = priced.reduce((sum, { item, base }) => sum + base * itemRiskRate(item), 0);
  return Math.ceil((base * policyRate(yearsWithMHPCO, isFollowUp) + risk) / PERCENT) + PROCESSING_FEE;
}

const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;
const DEDUCTIBLE = 100;
const CAP_MULTIPLIER = 2;

function insuranceCap(items: Item[]) {
  return CAP_MULTIPLIER * items.reduce((sum, item) => sum + priceListEntry(item.type).insuranceValue, 0);
}

function reimbursementRate(item: Item) {
  // Dragon material receives the standard full rate unless enchantment takes precedence.
  return (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL ? REDUCED_REIMBURSEMENT_RATE : 1;
}

function insuredItemFor(available: Item[], itemType: string) {
  const index = available.findIndex(item => item.type === itemType);
  if (index === -1) throw new Error(`No insured item for damage: ${itemType}`);
  const [item] = available.splice(index, 1);
  return item;
}

function reimburse(items: Item[], damages: Damage[]) {
  const available = [...items];
  const total = damages.reduce((sum, damage) => {
    if (damage.amount < 0) throw new Error(`Negative damage amount for ${damage.itemType}`);
    const item = insuredItemFor(available, damage.itemType);
    return sum + Math.max(0, damage.amount * reimbursementRate(item) - DEDUCTIBLE);
  }, 0);
  return Math.floor(total);
}

type Policy = { items: Item[]; remainingCap: number };

function settleClaim(policy: Policy, damages: Damage[]) {
  const payout = Math.min(policy.remainingCap, reimburse(policy.items, damages));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function evaluate({ customer, steps }: Scenario) {
  const policies = new Map<number, Policy>();
  const results = steps.map((step, index) => {
    if (step.op === 'quote') {
      const premium = quotePremium(step.items, customer.yearsWithMHPCO, policies.size > 0);
      policies.set(index, { items: step.items, remainingCap: insuranceCap(step.items) });
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Unknown policy: ${step.policy}`);
    return settleClaim(policy, step.incident.damages);
  });
  return { results };
}
