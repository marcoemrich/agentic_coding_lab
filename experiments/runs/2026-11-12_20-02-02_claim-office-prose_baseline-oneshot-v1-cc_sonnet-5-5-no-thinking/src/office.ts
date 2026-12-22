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
export interface Step {
  op: 'quote' | 'claim';
  items?: Item[];
  policy?: number;
  incident?: { cause: string; damages: Damage[] };
}
export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Step[];
}
export type Result = { premium: number } | { payout: number; remainingCap: number };

const MAIN: Record<string, { value: number; premium: number }> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
};
const COMPONENT = { value: 250, premium: 25, bundleSize: 3, bundlePremium: 60 };
const DEDUCTIBLE = 100;

const isMain = (type: string) => type in MAIN;
const insuredValue = (type: string) => (isMain(type) ? MAIN[type].value : COMPONENT.value);

function riskFactor(item: Item): number {
  let f = 1;
  if (item.cursed) f += 0.5;
  if ((item.enchantment ?? 0) >= 5) f += 0.3;
  return f;
}

// Work in integer percent to avoid floating point drift.
export function quotePremium(items: Item[], yearsWithMHPCO: number, priorContracts: number): number {
  let basePercent = 0; // premium * 100
  const components = new Map<string, Item[]>();
  for (const item of items) {
    if (isMain(item.type)) {
      basePercent += Math.round(MAIN[item.type].premium * riskFactor(item) * 100);
    } else {
      const list = components.get(item.type) ?? [];
      list.push(item);
      components.set(item.type, list);
    }
  }
  for (const list of components.values()) {
    const bundles = Math.floor(list.length / COMPONENT.bundleSize);
    // bundled components are priced at the special premium; risk applies to the remaining ones individually
    basePercent += bundles * COMPONENT.bundlePremium * 100;
    for (const item of list.slice(bundles * COMPONENT.bundleSize)) {
      basePercent += Math.round(COMPONENT.premium * riskFactor(item) * 100);
    }
  }
  let factor = 10000; // 1.0 in 1e-4
  if (yearsWithMHPCO >= 2) factor = (factor * 80) / 100;
  factor = (factor * (priorContracts === 0 ? 110 : 85)) / 100;
  // basePercent (1e-2) * factor (1e-4) => 1e-6 units
  const scaled = basePercent * factor;
  return Math.ceil(scaled / 1_000_000) + 5;
}

interface Policy {
  items: Item[];
  remainingCap: number;
}

export function run(scenario: Scenario): Result[] {
  const policies = new Map<number, Policy>();
  const results: Result[] = [];
  let quotes = 0;
  scenario.steps.forEach((step, index) => {
    if (step.op === 'quote') {
      const items = step.items ?? [];
      results.push({ premium: quotePremium(items, scenario.customer.yearsWithMHPCO, quotes) });
      const sum = items.reduce((s, i) => s + insuredValue(i.type), 0);
      policies.set(index, { items, remainingCap: 2 * sum });
      quotes++;
      return;
    }
    const policy = policies.get(step.policy as number);
    if (!policy) throw new Error(`Unknown policy ${step.policy}`);
    let total = 0;
    for (const d of step.incident?.damages ?? []) {
      const item = policy.items.find((i) => i.type === d.itemType);
      if (!item) continue;
      if (item.material?.toLowerCase() === 'dragon') total += d.amount;
      else if ((item.enchantment ?? 0) >= 8) total += Math.floor(d.amount / 2);
      else total += d.amount;
    }
    const payout = Math.min(Math.max(0, total - DEDUCTIBLE), policy.remainingCap);
    policy.remainingCap -= payout;
    results.push({ payout, remainingCap: policy.remainingCap });
  });
  return results;
}
