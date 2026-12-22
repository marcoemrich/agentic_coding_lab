export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface Customer {
  yearsWithMHPCO: number;
}

export interface Step {
  op: 'quote' | 'claim';
  items?: Item[];
  policy?: number;
  incident?: Incident;
}

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export type Result = { premium: number } | { payout: number; remainingCap: number };

interface Policy {
  items: Item[];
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

// Percentages are handled in permille-free integer percent to avoid float drift.
const isMain = (type: string): boolean => type in MAIN_ITEMS;

export function insuredValue(item: Item): number {
  return isMain(item.type) ? MAIN_ITEMS[item.type].value : COMPONENT.value;
}

function riskPercent(item: Item): number {
  return (item.cursed ? 50 : 0) + ((item.enchantment ?? 0) >= 5 ? 30 : 0);
}

/** Returns premium in G, rounded up. `contractNumber` is 1 for the first contract. */
export function quote(items: Item[], customer: Customer, contractNumber: number): number {
  // base premium in units of 1/100 G (percent-scaled)
  let scaled = 0;
  const components = new Map<string, Item[]>();
  for (const item of items) {
    if (isMain(item.type)) {
      scaled += MAIN_ITEMS[item.type].premium * (100 + riskPercent(item));
    } else {
      const list = components.get(item.type) ?? [];
      list.push(item);
      components.set(item.type, list);
    }
  }
  for (const list of components.values()) {
    const bundles = Math.floor(list.length / COMPONENT.bundleSize);
    const bundled = list.slice(0, bundles * COMPONENT.bundleSize);
    const rest = list.slice(bundles * COMPONENT.bundleSize);
    // risk surcharges apply per item; spread over bundle members on average
    for (let b = 0; b < bundles; b++) {
      const members = bundled.slice(b * 3, b * 3 + 3);
      const avgRisk = members.reduce((s, m) => s + riskPercent(m), 0);
      scaled += COMPONENT.bundlePremium * 100 + (COMPONENT.bundlePremium * avgRisk) / 3;
    }
    for (const item of rest) scaled += COMPONENT.premium * (100 + riskPercent(item));
  }

  let customerPercent = 100;
  if (customer.yearsWithMHPCO >= 2) customerPercent -= 20;
  customerPercent += contractNumber === 1 ? 10 : -15;

  // scaled is in 1/100 G; customerPercent in 1/100 -> 1/10000 G
  const premium = Math.ceil((scaled * customerPercent) / 10000 - 1e-9);
  return premium + PROCESSING_FEE;
}

export function claim(policy: Policy, incident: Incident): { payout: number; remainingCap: number } {
  let reimbursable = 0;
  for (const damage of incident.damages) {
    const candidates = policy.items.filter((i) => i.type === damage.itemType);
    const dragon = candidates.some((i) => i.material === 'dragon');
    const high = candidates.some((i) => (i.enchantment ?? 0) >= 8);
    if (dragon) reimbursable += damage.amount;
    else if (high) reimbursable += Math.floor(damage.amount / 2);
    else reimbursable += damage.amount;
  }
  const payout = Math.min(Math.max(0, reimbursable - DEDUCTIBLE), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function run(scenario: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  let quotes = 0;
  const results: Result[] = scenario.steps.map((step, index) => {
    if (step.op === 'quote') {
      const items = step.items ?? [];
      quotes++;
      policies.set(index, {
        items,
        remainingCap: 2 * items.reduce((s, i) => s + insuredValue(i), 0),
      });
      return { premium: quote(items, scenario.customer, quotes) };
    }
    const policy = policies.get(step.policy ?? -1);
    if (!policy) throw new Error(`Unknown policy ${step.policy}`);
    return claim(policy, step.incident ?? { cause: '', damages: [] });
  });
  return { results };
}
