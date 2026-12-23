export type Item = {type: string; cursed?: boolean; enchantment?: number; material?: string};
type Damage = {itemType: string; amount: number};
type Step = {op: 'quote'; items: Item[]} | {op: 'claim'; policy: number; incident: {damages: Damage[]}};

const processingFee = 5;
const component = {base: 25, value: 250};
const tariff: Record<string, {base: number; value: number}> = {
  sword: {base: 100, value: 1000},
  moonstone: component,
  rune: component,
  potion: {base: 40, value: 400},
  staff: {base: 80, value: 800},
  amulet: {base: 60, value: 600},
};
const assessment = 0.1;
const capMultiple = 2;
const deductible = 100;

function rateFor(type: string) {
  if (!Object.hasOwn(tariff, type)) throw new Error(`Unknown item: ${type}`);
  return tariff[type];
}

function pricedItems(items: Item[]) {
  const blockSize = 3;
  const blockPrice = 60;
  const counts = new Map<string, number>();
  for (const {type} of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return items.map(item => {
    const {type} = item;
    const rate = rateFor(type);
    const block = rate === component && counts.get(type) === blockSize;
    return {item, base: block ? blockPrice / blockSize : rate.base};
  });
}

function enchantmentSurcharge(level = 0) {
  const highLevel = 5;
  const rate = 0.3;
  return level >= highLevel ? rate : 0;
}

function riskRate(item: Item) {
  const curseRate = 0.5;
  return (item.cursed ? curseRate : 0) + enchantmentSurcharge(item.enchantment);
}

function loyaltyDiscount(years: number) {
  const loyaltyYears = 2;
  const loyaltyRate = 0.2;
  return years >= loyaltyYears ? loyaltyRate : 0;
}

function contractAdjustment(base: number, years: number, followUp: boolean) {
  const followUpRate = 0.15;
  const loyalty = base * loyaltyDiscount(years);
  const discount = followUp ? base * followUpRate : 0;
  return base * assessment - loyalty - discount;
}

function premium(items: Item[], years: number, followUp: boolean) {
  const lines = pricedItems(items);
  const base = lines.reduce((sum, line) => sum + line.base, 0);
  const risk = lines.reduce((sum, line) => sum + line.base * riskRate(line.item), 0);
  return Math.ceil(base + contractAdjustment(base, years, followUp) + risk + processingFee);
}

function coverageLimit(items: Item[]) {
  return items.reduce((sum, item) => sum + rateFor(item.type).value, 0) * capMultiple;
}

function reimbursementRate(level = 0) {
  const threshold = 8;
  const reduced = 0.5;
  return level >= threshold ? reduced : 1;
}

function matchDamages(items: Item[], damages: Damage[]) {
  const available = new Map<string, Item[]>();
  // Stack each type so the first quoted item is matched first.
  for (const item of [...items].reverse()) {
    const stack = available.get(item.type) ?? [];
    stack.push(item);
    available.set(item.type, stack);
  }
  return damages.map(damage => {
    const item = available.get(damage.itemType)?.pop();
    if (!item) throw new Error(`Not insured: ${damage.itemType}`);
    return {damage, item};
  });
}

function damageAmount({amount}: Damage) {
  if (amount < 0) throw new Error('Negative damage amount');
  return amount;
}

function reimbursement(damage: Damage, item: Item) {
  return Math.max(0, damageAmount(damage) * reimbursementRate(item.enchantment) - deductible);
}

class Policy {
  private remainingCap: number;

  constructor(private readonly items: Item[]) {
    this.remainingCap = coverageLimit(items);
  }

  settle(damages: Damage[]) {
    const matches = matchDamages(this.items, damages);
    const total = matches.reduce((sum, {damage, item}) => sum + reimbursement(damage, item), 0);
    const payout = Math.min(this.remainingCap, Math.floor(total));
    this.remainingCap -= payout;
    return {payout, remainingCap: this.remainingCap};
  }
}

export function run(steps: Step[], years = 0) {
  const policies = new Map<number, Policy>();
  return steps.map((step, index) => {
    if (step.op === 'quote') {
      const price = premium(step.items, years, policies.size > 0);
      policies.set(index, new Policy(step.items));
      return {premium: price};
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error('Expected an earlier quote');
    return policy.settle(step.incident.damages);
  });
}
