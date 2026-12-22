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

const COMPONENT = { value: 250, premium: 25, bundleSize: 3, bundlePremium: 60 };
const DEDUCTIBLE = 100;
const PROCESSING_FEE = 5;

const isMain = (type: string): boolean => type in MAIN_ITEMS;

function insuredValue(item: Item): number {
  return isMain(item.type) ? MAIN_ITEMS[item.type].value : COMPONENT.value;
}

export function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + insuredValue(item), 0);
}

const ceilDiv = (a: number, b: number): number => Math.ceil(a / b);

/** Base premium of one main item including its risk surcharges, in percent-G (G * 100). */
function mainItemPremium(item: Item): number {
  let percent = 100;
  if (item.cursed) percent += 50;
  if ((item.enchantment ?? 0) >= 5) percent += 30;
  return MAIN_ITEMS[item.type].premium * percent;
}

function componentPremium(items: Item[]): number {
  const counts = new Map<string, number>();
  let total = 0;
  for (const item of items) {
    // risk surcharges apply per component; bundling is by alike type
    counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
  }
  for (const [type, count] of counts) {
    const group = items.filter((i) => i.type === type);
    const bundles = Math.floor(count / COMPONENT.bundleSize);
    const bundled = group.slice(0, bundles * COMPONENT.bundleSize);
    const rest = group.slice(bundles * COMPONENT.bundleSize);
    total += bundles * COMPONENT.bundlePremium * 100;
    total += rest.length * COMPONENT.premium * 100;
    void bundled;
  }
  return total;
}

export function quotePremium(items: Item[], yearsWithMHPCO: number, isFirstContract: boolean): number {
  const mains = items.filter((i) => isMain(i.type));
  const components = items.filter((i) => !isMain(i.type));
  const base = mains.reduce((s, i) => s + mainItemPremium(i), 0) + componentPremium(components);

  let factor = 100;
  if (yearsWithMHPCO >= 2) factor -= 20;
  factor += isFirstContract ? 10 : -15;

  // base is G*100, factor is percent => G*10000
  const premium = ceilDiv(base * factor, 10000) + PROCESSING_FEE;
  return premium;
}

export function processClaim(policy: Policy, incident: Incident): number {
  let reimbursable = 0; // in percent-G
  for (const damage of incident.damages) {
    const item = policy.items.find((i) => i.type === damage.itemType);
    let percent = 100;
    if (item) {
      if (item.material === 'dragon') percent = 100;
      else if ((item.enchantment ?? 0) >= 8) percent = 50;
    }
    reimbursable += damage.amount * percent;
  }
  const afterDeductible = Math.max(0, Math.floor(reimbursable / 100) - DEDUCTIBLE);
  const payout = Math.min(afterDeductible, policy.remainingCap);
  policy.remainingCap -= payout;
  return payout;
}

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Array<
    | { op: 'quote'; items: Item[] }
    | { op: 'claim'; policy: number; incident: Incident }
  >;
}

export function runScenario(scenario: Scenario): { results: object[] } {
  const policies = new Map<number, Policy>();
  let quotes = 0;
  const results = scenario.steps.map((step, index) => {
    if (step.op === 'quote') {
      const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, quotes === 0);
      quotes++;
      policies.set(index, { items: step.items, remainingCap: 2 * insuranceSum(step.items) });
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Unknown policy at step ${step.policy}`);
    const payout = processClaim(policy, step.incident);
    return { payout, remainingCap: policy.remainingCap };
  });
  return { results };
}
