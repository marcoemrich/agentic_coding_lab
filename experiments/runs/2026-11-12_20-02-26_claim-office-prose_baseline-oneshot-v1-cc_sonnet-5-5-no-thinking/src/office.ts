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

export interface Policy {
  items: Item[];
  remainingCap: number;
}

const MAIN_ITEMS: Record<string, { value: number; premium: number }> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
};

const COMPONENT_VALUE = 250;
const COMPONENT_PREMIUM = 25;
const COMPONENT_TRIPLE_PREMIUM = 60;
const PROCESSING_FEE = 5;
const DEDUCTIBLE = 100;

const ceilDiv = (a: number, b: number): number => Math.ceil(a / b);

export function insuranceSum(items: Item[]): number {
  return items.reduce((sum, i) => sum + (MAIN_ITEMS[i.type]?.value ?? COMPONENT_VALUE), 0);
}

/** Item risk surcharges in percent. */
function riskPercent(item: Item): number {
  return (item.cursed ? 50 : 0) + ((item.enchantment ?? 0) >= 5 ? 30 : 0);
}

/** Base premium in 1/100 G including risk surcharges. */
function basePremiumCents(items: Item[]): number {
  let total = 0;
  const components = new Map<string, Item[]>();
  for (const item of items) {
    const main = MAIN_ITEMS[item.type];
    if (main) {
      total += main.premium * (100 + riskPercent(item));
    } else {
      const group = components.get(item.type) ?? [];
      group.push(item);
      components.set(item.type, group);
    }
  }
  for (const group of components.values()) {
    const triples = Math.floor(group.length / 3);
    // Triples are priced as a block; risk surcharges are applied per item on its share.
    const blockItems = group.slice(0, triples * 3);
    const blockRisk = blockItems.reduce((s, i) => s + riskPercent(i), 0) / 3;
    total += triples * COMPONENT_TRIPLE_PREMIUM * (100 + blockRisk);
    for (const item of group.slice(triples * 3)) {
      total += COMPONENT_PREMIUM * (100 + riskPercent(item));
    }
  }
  return total;
}

export function quotePremium(items: Item[], yearsWithMHPCO: number, contractIndex: number): number {
  let adjust = 0;
  if (yearsWithMHPCO >= 2) adjust -= 20;
  adjust += contractIndex === 0 ? 10 : -15;
  const cents = basePremiumCents(items) * (100 + adjust);
  return ceilDiv(Math.round(cents), 10000) + PROCESSING_FEE;
}

export function createPolicy(items: Item[]): Policy {
  return { items, remainingCap: 2 * insuranceSum(items) };
}

function reimbursementPercent(policy: Policy, itemType: string): number {
  const matching = policy.items.filter((i) => i.type === itemType);
  const item = matching[0];
  if (!item) return 100;
  if ((item.enchantment ?? 0) >= 8) return 50;
  if (item.material === "dragon") return 100;
  return 100;
}

export function processClaim(policy: Policy, incident: Incident): { payout: number; remainingCap: number } {
  const gross = incident.damages.reduce(
    (sum, d) => sum + Math.floor((d.amount * reimbursementPercent(policy, d.itemType)) / 100),
    0,
  );
  const payout = Math.min(Math.max(0, gross - DEDUCTIBLE), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Array<
    | { op: "quote"; items: Item[] }
    | { op: "claim"; policy: number; incident: Incident }
  >;
}

export function runScenario(scenario: Scenario): { results: object[] } {
  const policies = new Map<number, Policy>();
  let quotes = 0;
  const results = scenario.steps.map((step, index) => {
    if (step.op === "quote") {
      const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, quotes++);
      policies.set(index, createPolicy(step.items));
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Unknown policy at step ${step.policy}`);
    return processClaim(policy, step.incident);
  });
  return { results };
}
