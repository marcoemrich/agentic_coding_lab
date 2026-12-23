type Item = { type: string; cursed?: boolean; enchantment?: number };
type Quote = { op: 'quote'; items: Item[] };
const componentTariff = { base: 25, value: 250 };
const tariffs: Record<string, { base: number; value: number }> = {
  sword: { base: 100, value: 1000 },
  amulet: { base: 60, value: 600 },
  staff: { base: 80, value: 800 },
  potion: { base: 40, value: 400 },
  rune: componentTariff,
  moonstone: componentTariff,
};

function itemBase(type: string, count: number) {
  if (!Object.hasOwn(tariffs, type)) throw new Error(`Unknown item: ${type}`);
  const blockSize = 3;
  const blockPrice = 60;
  const component = type === 'rune' || type === 'moonstone';
  return component && count === blockSize ? blockPrice / blockSize : tariffs[type].base;
}

function pricedItems(items: Item[]) {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return items.map(item => ({ item, base: itemBase(item.type, counts.get(item.type)!) }));
}

function enchantmentSurcharge(level: number, base: number) {
  const threshold = 5;
  const rate = 0.3;
  return level >= threshold ? base * rate : 0;
}

function riskSurcharge(item: Item, base: number) {
  const curse = 0.5;
  return (item.cursed ? base * curse : 0) + enchantmentSurcharge(item.enchantment ?? 0, base);
}

function loyaltyDiscount(years: number, base: number) {
  const loyaltyYears = 2;
  const loyaltyRate = 0.2;
  return years >= loyaltyYears ? base * loyaltyRate : 0;
}

function customerDiscount(base: number, years: number, followUp: boolean) {
  const followUpRate = 0.15;
  return loyaltyDiscount(years, base) + (followUp ? base * followUpRate : 0);
}

function premium(items: Item[], years: number, followUp: boolean) {
  const processingFee = 5;
  const assessment = 0.1;
  const priced = pricedItems(items);
  const base = priced.reduce((sum, line) => sum + line.base, 0);
  const risk = priced.reduce((sum, line) => sum + riskSurcharge(line.item, line.base), 0);
  const discounts = customerDiscount(base, years, followUp);
  return Math.ceil(base + risk + base * assessment - discounts + processingFee);
}

type Damage = { itemType: string; amount: number };
type Claim = { op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] } };
type Scenario = { customer: { yearsWithMHPCO: number }; steps: (Quote | Claim)[] };

function reimbursementRate(item: Item) {
  const threshold = 8;
  const reducedRate = 0.5;
  return (item.enchantment ?? 0) >= threshold ? reducedRate : 1;
}

function incidentMatcher(items: Item[]) {
  const available = new Map<string, Item[]>();
  // Pop repeated types in the order they were insured.
  for (const item of [...items].reverse()) {
    const group = available.get(item.type) ?? [];
    group.push(item);
    available.set(item.type, group);
  }
  return (type: string) => {
    const item = available.get(type)?.pop();
    if (!item) throw new Error(`Not insured: ${type}`);
    return item;
  };
}

function damagePayout(item: Item, amount: number) {
  const deductible = 100;
  return Math.max(0, amount * reimbursementRate(item) - deductible);
}

function incidentPayout(items: Item[], damages: Damage[]) {
  const match = incidentMatcher(items);
  const total = damages.reduce((sum, { itemType, amount }) =>
    sum + damagePayout(match(itemType), amount), 0);
  return Math.floor(total);
}

function policyCap(items: Item[]) {
  const capMultiplier = 2;
  const value = items.reduce((sum, item) => sum + tariffs[item.type].value, 0);
  return value * capMultiplier;
}

type Policy = { items: Item[]; remainingCap: number };

function validateDamages(damages: Damage[]) {
  if (damages.some(({ amount }) => amount < 0)) {
    throw new Error('Damage amount cannot be negative');
  }
}

function settleClaim(policy: Policy, damages: Damage[]) {
  validateDamages(damages);
  const payout = Math.min(policy.remainingCap, incidentPayout(policy.items, damages));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function run({ customer, steps }: Scenario) {
  const policies = new Map<number, Policy>();
  const results = steps.map((step, index) => {
    if (step.op === 'claim') {
      const policy = policies.get(step.policy);
      if (!policy) throw new Error(`Unknown policy: ${step.policy}`);
      return settleClaim(policy, step.incident.damages);
    }
    const charge = premium(step.items, customer.yearsWithMHPCO, policies.size > 0);
    policies.set(index, { items: step.items, remainingCap: policyCap(step.items) });
    return { premium: charge };
  });
  return { results };
}
