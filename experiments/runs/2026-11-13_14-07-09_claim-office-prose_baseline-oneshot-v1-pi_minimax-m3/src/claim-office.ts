/**
 * Core rules of the MHPCO (Most Honorable Privileged Claims Office for
 * Magical Risks and Cursed Items).
 *
 * The office is bureaucratic, stingy and proud of its traditions:
 * every amount is rounded to whole G in the office's favour — premiums
 * are rounded up, payouts are rounded down.
 */

export type ItemTypeName =
  | 'sword'
  | 'amulet'
  | 'staff'
  | 'potion'
  | 'rune'
  | 'moonstone';

export interface PriceEntry {
  /** insurance value in G */
  value: number;
  /** base premium in G for a single item */
  premium: number;
  /** components are components (runes, moonstones) */
  component: boolean;
}

export const PRICE_LIST: Readonly<Record<string, PriceEntry>> = {
  sword: { value: 1000, premium: 100, component: false },
  amulet: { value: 600, premium: 60, component: false },
  staff: { value: 800, premium: 80, component: false },
  potion: { value: 400, premium: 40, component: false },
  rune: { value: 250, premium: 25, component: true },
  moonstone: { value: 250, premium: 25, component: true },
};

/** base premium of a building block of 3 alike components */
export const BLOCK_PREMIUM = 60;
export const BLOCK_SIZE = 3;

/** risk surcharges */
export const CURSE_SURCHARGE = 0.5;
export const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
export const HIGH_ENCHANTMENT_LEVEL = 5;

/** policy wide modifiers */
export const LOYALTY_DISCOUNT = 0.2;
export const LOYALTY_YEARS = 2;
export const FIRST_INSURANCE_SURCHARGE = 0.1;
export const FOLLOW_UP_DISCOUNT = 0.15;
export const PROCESSING_FEE = 5;

/** claim handling */
export const DEDUCTIBLE = 100;
export const CAP_FACTOR = 2;
export const HIGH_ENCHANTMENT_CLAIM_LEVEL = 8;
export const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;

export interface ItemInput {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface CustomerInput {
  yearsWithMHPCO: number;
}

export interface DamageInput {
  itemType: string;
  amount: number;
}

export interface IncidentInput {
  cause: string;
  damages: DamageInput[];
}

export interface QuoteStep {
  op: 'quote';
  items: ItemInput[];
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: IncidentInput;
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  customer: CustomerInput;
  steps: Step[];
}

export interface PolicyItem {
  type: string;
  material: string;
  enchantment: number;
  cursed: boolean;
  /** insurance value in G */
  value: number;
  /** base premium in G attributed to this item */
  basePremium: number;
}

export interface Policy {
  items: PolicyItem[];
  /** sum of the insurance values of all covered items */
  insuranceSum: number;
  /** total payout cap (twice the insurance sum) */
  cap: number;
  /** payout cap still available */
  remainingCap: number;
}

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export type StepResult = QuoteResult | ClaimResult;

/** Raised for every condition the MHPCO refuses to handle. */
export class ClaimOfficeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ClaimOfficeError';
  }
}

const isComponent = (type: string): boolean => PRICE_LIST[type]?.component === true;

/**
 * Base premium for every item of a quote.
 *
 * Main items are priced individually. Components are collected per type:
 * a building block of exactly 3 alike components carries the special
 * base premium of 60 G (20 G per component); any other count of alike
 * components is priced at the regular 25 G per component.
 */
function basePremiums(items: ItemInput[]): number[] {
  const perItem: number[] = new Array(items.length).fill(0);
  const componentCounts = new Map<string, number>();

  items.forEach((item, index) => {
    const entry = PRICE_LIST[item.type];
    if (!entry) {
      throw new ClaimOfficeError(`unknown item type: ${item.type}`);
    }
    perItem[index] = entry.premium;
    if (entry.component) {
      componentCounts.set(item.type, (componentCounts.get(item.type) ?? 0) + 1);
    }
  });

  // a block of exactly 3 alike components replaces the regular pricing
  for (const [type, count] of componentCounts) {
    if (count !== BLOCK_SIZE) continue;
    const indexes = items
      .map((item, index) => (item.type === type ? index : -1))
      .filter((index) => index >= 0);
    for (const index of indexes) {
      perItem[index] = BLOCK_PREMIUM / BLOCK_SIZE;
    }
  }

  return perItem;
}

/** risk surcharge of a single item, relative to its base premium */
function itemSurcharge(item: ItemInput, base: number): number {
  let surcharge = 0;
  if (item.cursed === true) {
    surcharge += CURSE_SURCHARGE * base;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) {
    surcharge += HIGH_ENCHANTMENT_SURCHARGE * base;
  }
  return surcharge;
}

interface PricedItems {
  policyItems: PolicyItem[];
  policyBase: number;
  surcharges: number;
  insuranceSum: number;
}

function priceItems(items: ItemInput[]): PricedItems {
  const bases = basePremiums(items);
  const policyItems: PolicyItem[] = [];
  let policyBase = 0;
  let surcharges = 0;
  let insuranceSum = 0;

  items.forEach((item, index) => {
    const entry = PRICE_LIST[item.type];
    const base = bases[index];
    policyBase += base;
    insuranceSum += entry.value;
    surcharges += itemSurcharge(item, base);
    policyItems.push({
      type: item.type,
      material: item.material ?? '',
      enchantment: item.enchantment ?? 0,
      cursed: item.cursed === true,
      value: entry.value,
      basePremium: base,
    });
  });

  return { policyItems, policyBase, surcharges, insuranceSum };
}

/**
 * Policy wide modifiers, all relative to the policy base premium.
 *
 * The loyalty discount rewards long-standing customers, the follow-up
 * discount applies to every contract after the first one. The initial
 * assessment surcharge applies to every item of every quote: each item
 * in a quote is a first insurance, regardless of customer history.
 */
function policyWideAdjustments(
  policyBase: number,
  customer: CustomerInput,
  contractNumber: number,
): number {
  let adjustment = FIRST_INSURANCE_SURCHARGE * policyBase;
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) {
    adjustment -= LOYALTY_DISCOUNT * policyBase;
  }
  if (contractNumber > 1) {
    adjustment -= FOLLOW_UP_DISCOUNT * policyBase;
  }
  return adjustment;
}

/**
 * Quote a premium for a list of items.
 *
 * Item specific modifiers (curse, high enchantment) apply to the base
 * premium of the affected item; policy wide modifiers (loyalty, first
 * insurance, follow-up contract) apply to the policy base premium (the
 * sum of all item base premiums); the processing fee is added at the
 * very end.
 */
export function quote(
  items: ItemInput[],
  customer: CustomerInput,
  contractNumber: number,
): { premium: number; policy: Policy } {
  if (!Array.isArray(items)) {
    throw new ClaimOfficeError('quote step requires an "items" array');
  }

  const { policyItems, policyBase, surcharges, insuranceSum } = priceItems(items);
  const premium =
    policyBase +
    surcharges +
    policyWideAdjustments(policyBase, customer, contractNumber) +
    PROCESSING_FEE;

  const cap = CAP_FACTOR * insuranceSum;
  const policy: Policy = {
    items: policyItems,
    insuranceSum,
    cap,
    remainingCap: cap,
  };

  return { premium: Math.ceil(premium), policy };
}

/** validate a single damage entry and return the covered item */
function matchDamage(
  policy: Policy,
  used: Set<number>,
  damage: DamageInput,
): PolicyItem {
  if (!damage || typeof damage.itemType !== 'string') {
    throw new ClaimOfficeError('damage entry requires an "itemType"');
  }
  if (!PRICE_LIST[damage.itemType]) {
    throw new ClaimOfficeError(`unknown item type: ${damage.itemType}`);
  }
  if (typeof damage.amount !== 'number' || !Number.isFinite(damage.amount)) {
    throw new ClaimOfficeError('damage entry requires a numeric "amount"');
  }
  if (damage.amount < 0) {
    throw new ClaimOfficeError(
      `negative damage amount for ${damage.itemType}: ${damage.amount}`,
    );
  }

  const index = policy.items.findIndex(
    (item, itemIndex) => item.type === damage.itemType && !used.has(itemIndex),
  );
  if (index < 0) {
    throw new ClaimOfficeError(`item ${damage.itemType} is not covered by the policy`);
  }
  used.add(index);
  return policy.items[index];
}

/**
 * Reimbursement of a single damaged item.
 *
 * Items with an enchantment level of 8 or more are reimbursed at 50 %;
 * the dragon material clause then has no additional effect. Dragon
 * material is reimbursed in full.
 */
function reimbursement(item: PolicyItem, amount: number): number {
  if (item.enchantment >= HIGH_ENCHANTMENT_CLAIM_LEVEL) {
    return amount * HIGH_ENCHANTMENT_REIMBURSEMENT;
  }
  return amount;
}

/**
 * Process a damage claim against a policy.
 *
 * Every damaged item carries its own deductible. Items with an
 * enchantment level of 8 or more are reimbursed at 50 %, dragon
 * material is reimbursed in full. The total payout of a policy is
 * capped at twice the insurance sum.
 */
export function claim(policy: Policy, incident: IncidentInput): ClaimResult {
  if (!incident || !Array.isArray(incident.damages)) {
    throw new ClaimOfficeError('claim step requires an "incident" with "damages"');
  }

  const used = new Set<number>();
  let total = 0;

  for (const damage of incident.damages) {
    const item = matchDamage(policy, used, damage);
    total += reimbursement(item, damage.amount) - DEDUCTIBLE;
  }

  if (total < 0) total = 0;
  const capped = Math.min(total, policy.remainingCap);
  const payout = Math.floor(capped);
  policy.remainingCap -= payout;

  return { payout, remainingCap: policy.remainingCap };
}

interface ScenarioState {
  customer: CustomerInput;
  /** policies by the index of the step that created them */
  policies: Map<number, Policy>;
  /** policies in the order they were quoted */
  quotePolicies: Policy[];
  contracts: number;
}

function runQuoteStep(
  step: QuoteStep,
  index: number,
  state: ScenarioState,
): QuoteResult {
  state.contracts += 1;
  const { premium, policy } = quote(
    step.items ?? [],
    state.customer,
    state.contracts,
  );
  state.policies.set(index, policy);
  state.quotePolicies.push(policy);
  return { premium };
}

function runClaimStep(
  step: ClaimStep,
  index: number,
  state: ScenarioState,
): ClaimResult {
  // the policy is addressed by the index of the step that created it;
  // the order of the quotes is accepted as well
  const policy = state.policies.get(step.policy) ?? state.quotePolicies[step.policy];
  if (!policy) {
    throw new ClaimOfficeError(
      `step ${index} references an unknown policy: ${step.policy}`,
    );
  }
  return claim(policy, step.incident);
}

/** Run a single step of a scenario. */
function runStep(step: Step, index: number, state: ScenarioState): StepResult {
  if (!step || typeof step !== 'object') {
    throw new ClaimOfficeError(`step ${index} must be an object`);
  }
  if (step.op === 'quote') {
    return runQuoteStep(step, index, state);
  }
  if (step.op === 'claim') {
    return runClaimStep(step, index, state);
  }
  throw new ClaimOfficeError(
    `step ${index} has an unknown op: ${String((step as { op?: unknown }).op)}`,
  );
}

/** Run a whole scenario and produce the result of every step. */
export function runScenario(scenario: Scenario): { results: StepResult[] } {
  if (!scenario || typeof scenario !== 'object') {
    throw new ClaimOfficeError('input must be a JSON object');
  }
  if (!scenario.customer || typeof scenario.customer !== 'object') {
    throw new ClaimOfficeError('input requires a "customer" object');
  }
  if (!Array.isArray(scenario.steps)) {
    throw new ClaimOfficeError('input requires a "steps" array');
  }

  const state: ScenarioState = {
    customer: {
      yearsWithMHPCO: Number(scenario.customer.yearsWithMHPCO ?? 0),
    },
    policies: new Map<number, Policy>(),
    quotePolicies: [],
    contracts: 0,
  };

  const results: StepResult[] = scenario.steps.map((step, index) =>
    runStep(step, index, state),
  );

  return { results };
}
