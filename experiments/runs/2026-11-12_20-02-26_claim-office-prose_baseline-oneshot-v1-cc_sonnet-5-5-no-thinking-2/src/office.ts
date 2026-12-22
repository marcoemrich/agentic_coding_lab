export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Customer {
  yearsWithMHPCO: number;
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface Policy {
  items: Item[];
  insuranceSum: number;
  remainingCap: number;
}

const MAIN_ITEMS: Record<string, { value: number; premium: number }> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
};

const COMPONENT = { value: 250, premium: 25, bundleSize: 3, bundlePremium: 60 };
const PROCESSING_FEE = 5;
const DEDUCTIBLE = 100;

const isMain = (type: string) => type in MAIN_ITEMS;

const insuranceValue = (item: Item) =>
  isMain(item.type) ? MAIN_ITEMS[item.type].value : COMPONENT.value;

/** Risk surcharge in percent points (additive). */
function riskPercent(item: Item): number {
  return (item.cursed ? 50 : 0) + ((item.enchantment ?? 0) >= 5 ? 30 : 0);
}

/** Base premium in G times risk percent (i.e. in 1/100 G). */
function riskAdjustedBase(items: Item[]): number {
  let total = 0;
  const bundles = new Map<string, { item: Item; count: number }>();
  for (const item of items) {
    if (isMain(item.type)) {
      total += MAIN_ITEMS[item.type].premium * (100 + riskPercent(item));
    } else {
      const key = `${item.type}|${riskPercent(item)}`;
      const entry = bundles.get(key) ?? { item, count: 0 };
      entry.count++;
      bundles.set(key, entry);
    }
  }
  for (const { item, count } of bundles.values()) {
    const base =
      Math.floor(count / COMPONENT.bundleSize) * COMPONENT.bundlePremium +
      (count % COMPONENT.bundleSize) * COMPONENT.premium;
    total += base * (100 + riskPercent(item));
  }
  return total;
}

export function quote(
  items: Item[],
  customer: Customer,
  isFirstContract: boolean,
): { premium: number; policy: Policy } {
  const loyalty = customer.yearsWithMHPCO >= 2 ? 80 : 100;
  const contract = isFirstContract ? 110 : 85;
  // scaled by 100 (risk) * 100 (loyalty) * 100 (contract)
  const scaled = riskAdjustedBase(items) * loyalty * contract;
  const premium = Math.ceil(scaled / 1_000_000) + PROCESSING_FEE;
  const insuranceSum = items.reduce((sum, i) => sum + insuranceValue(i), 0);
  return {
    premium,
    policy: { items, insuranceSum, remainingCap: 2 * insuranceSum },
  };
}

function reimbursable(damage: Damage, policy: Policy): number {
  const item = policy.items.find((i) => i.type === damage.itemType);
  if (item?.material?.toLowerCase() === 'dragon') return damage.amount;
  if ((item?.enchantment ?? 0) >= 8) return Math.floor(damage.amount / 2);
  return damage.amount;
}

export function claim(
  incident: Incident,
  policy: Policy,
): { payout: number; remainingCap: number } {
  const gross = incident.damages.reduce(
    (sum, d) => sum + reimbursable(d, policy),
    0,
  );
  const payout = Math.min(Math.max(gross - DEDUCTIBLE, 0), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export interface Step {
  op: 'quote' | 'claim';
  items?: Item[];
  policy?: number;
  incident?: Incident;
}

export function run(scenario: { customer: Customer; steps: Step[] }) {
  const policies = new Map<number, Policy>();
  let quotes = 0;
  const results = scenario.steps.map((step, index) => {
    if (step.op === 'quote') {
      const { premium, policy } = quote(
        step.items ?? [],
        scenario.customer,
        quotes === 0,
      );
      quotes++;
      policies.set(index, policy);
      return { premium };
    }
    const policy = policies.get(step.policy as number);
    if (!policy) throw new Error(`Unknown policy ${step.policy}`);
    return claim(step.incident as Incident, policy);
  });
  return { results };
}
