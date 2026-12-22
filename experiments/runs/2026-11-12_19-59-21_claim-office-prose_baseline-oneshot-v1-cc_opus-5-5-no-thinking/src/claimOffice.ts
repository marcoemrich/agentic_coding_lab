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

export type Step =
  | { op: 'quote'; items: Item[] }
  | { op: 'claim'; policy: number; incident: Incident };

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export type Result = { premium: number } | { payout: number; remainingCap: number };

interface PriceEntry {
  value: number;
  basePremium: number;
}

const MAIN_ITEMS: Record<string, PriceEntry> = {
  sword: { value: 1000, basePremium: 100 },
  amulet: { value: 600, basePremium: 60 },
  staff: { value: 800, basePremium: 80 },
  potion: { value: 400, basePremium: 40 },
};

const COMPONENT: PriceEntry = { value: 250, basePremium: 25 };
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;

const CURSED_SURCHARGE = 0.5;
const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
const HIGH_ENCHANTMENT_PREMIUM_LEVEL = 5;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 0.2;
const FIRST_INSURANCE_SURCHARGE = 0.1;
const FOLLOW_UP_CONTRACT_DISCOUNT = 0.15;
const PROCESSING_FEE = 5;

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const HIGH_ENCHANTMENT_CLAIM_LEVEL = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;
const DRAGON_MATERIAL = 'dragon';

const EPSILON = 1e-9;

/** Rounds up — in the MHPCO's favor when it is collecting money. */
const roundUp = (x: number): number => Math.ceil(x - EPSILON);
/** Rounds down — in the MHPCO's favor when it is paying money. */
const roundDown = (x: number): number => Math.floor(x + EPSILON);

const isMainItem = (item: Item): boolean => item.type in MAIN_ITEMS;

export const insuranceValue = (item: Item): number =>
  (MAIN_ITEMS[item.type] ?? COMPONENT).value;

const riskFactor = (item: Item): number => {
  let surcharge = 0;
  if (item.cursed) surcharge += CURSED_SURCHARGE;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_PREMIUM_LEVEL) surcharge += HIGH_ENCHANTMENT_SURCHARGE;
  return 1 + surcharge;
};

const alikeKey = (item: Item): string =>
  JSON.stringify([item.type, item.material ?? null, item.enchantment ?? 0, item.cursed ?? false]);

/** Sum of risk-adjusted base premiums, applying component building blocks. */
export const itemsPremium = (items: Item[]): number => {
  let total = 0;
  const componentGroups = new Map<string, Item[]>();
  for (const item of items) {
    if (isMainItem(item)) {
      total += MAIN_ITEMS[item.type].basePremium * riskFactor(item);
    } else {
      const key = alikeKey(item);
      const group = componentGroups.get(key) ?? [];
      group.push(item);
      componentGroups.set(key, group);
    }
  }
  for (const group of componentGroups.values()) {
    const factor = riskFactor(group[0]);
    const blocks = Math.floor(group.length / COMPONENT_BLOCK_SIZE);
    const singles = group.length % COMPONENT_BLOCK_SIZE;
    total += (blocks * COMPONENT_BLOCK_PREMIUM + singles * COMPONENT.basePremium) * factor;
  }
  return total;
};

export const quotePremium = (items: Item[], customer: Customer, contractIndex: number): number => {
  let premium = itemsPremium(items);
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) premium *= 1 - LOYALTY_DISCOUNT;
  if (contractIndex === 0) {
    if (customer.yearsWithMHPCO === 0) premium *= 1 + FIRST_INSURANCE_SURCHARGE;
  } else {
    premium *= 1 - FOLLOW_UP_CONTRACT_DISCOUNT;
  }
  return roundUp(premium + PROCESSING_FEE);
};

export class Policy {
  private paidOut = 0;
  readonly cap: number;

  constructor(readonly items: Item[]) {
    this.cap = CAP_FACTOR * items.reduce((sum, item) => sum + insuranceValue(item), 0);
  }

  get remainingCap(): number {
    return this.cap - this.paidOut;
  }

  claim(incident: Incident): { payout: number; remainingCap: number } {
    const covered = incident.damages.reduce((sum, d) => sum + this.reimbursable(d), 0);
    const afterDeductible = Math.max(0, roundDown(covered) - DEDUCTIBLE);
    const payout = Math.min(afterDeductible, this.remainingCap);
    this.paidOut += payout;
    return { payout, remainingCap: this.remainingCap };
  }

  private reimbursable(damage: Damage): number {
    const item = this.items.find((i) => i.type === damage.itemType);
    if (!item || damage.amount <= 0) return 0;
    if (item.material?.toLowerCase().includes(DRAGON_MATERIAL)) return damage.amount;
    if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_CLAIM_LEVEL) {
      return damage.amount * HIGH_ENCHANTMENT_REIMBURSEMENT;
    }
    return damage.amount;
  }
}

export const runScenario = (scenario: Scenario): { results: Result[] } => {
  const policies = new Map<number, Policy>();
  let contracts = 0;
  const results = scenario.steps.map((step, index): Result => {
    if (step.op === 'quote') {
      const premium = quotePremium(step.items, scenario.customer, contracts++);
      policies.set(index, new Policy(step.items));
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Step ${index}: no policy created at step ${step.policy}`);
    return policy.claim(step.incident);
  });
  return { results };
};
