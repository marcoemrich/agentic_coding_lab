/**
 * MHPCO — Most Honorable Privileged Claims Office for Magical Risks and
 * Cursed Items. Policy quoting and claim processing logic.
 */

// ---------------------------------------------------------------------------
// Input / output types (matching the normative JSON schema)
// ---------------------------------------------------------------------------

export type ItemType =
  | 'sword'
  | 'amulet'
  | 'staff'
  | 'potion'
  | 'rune'
  | 'moonstone';

export interface QuoteItem {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface QuoteStep {
  op: 'quote';
  items: QuoteItem[];
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface ClaimStep {
  op: 'claim';
  /** Zero-based index of the quote step that created the policy. */
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

export interface Customer {
  yearsWithMHPCO: number;
}

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export type StepResult = QuoteResult | ClaimResult;

export interface ScenarioOutput {
  results: StepResult[];
}

// ---------------------------------------------------------------------------
// Price list
// ---------------------------------------------------------------------------

interface PriceListEntry {
  insuranceValue: number;
  basePremium: number;
  component: boolean;
}

export const PRICE_LIST: Record<string, PriceListEntry> = {
  sword: { insuranceValue: 1000, basePremium: 100, component: false },
  amulet: { insuranceValue: 600, basePremium: 60, component: false },
  staff: { insuranceValue: 800, basePremium: 80, component: false },
  potion: { insuranceValue: 400, basePremium: 40, component: false },
  rune: { insuranceValue: 250, basePremium: 25, component: true },
  moonstone: { insuranceValue: 250, basePremium: 25, component: true },
};

/** Base premium for a building block of 3 alike components. */
const COMPONENT_TRIO_PREMIUM = 60;
const COMPONENT_TRIO_SIZE = 3;

const CURSED_SURCHARGE = 0.5;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
const LOYAL_YEARS = 2;
const LOYALTY_DISCOUNT = 0.2;
const INITIAL_ASSESSMENT_SURCHARGE = 0.1;
const REPEAT_CONTRACT_DISCOUNT = 0.15;
const PROCESSING_FEE = 5;

const DEDUCTIBLE = 100;
const VERY_HIGH_ENCHANTMENT_LEVEL = 8;
const VERY_HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;
const CAP_MULTIPLIER = 2;
const DRAGON_MATERIAL = 'dragon';

/** Precision used to snap amounts past floating point noise before rounding. */
const SNAP_PRECISION = 1e9;

/**
 * All amounts are rounded to whole G in the MHPCO's favor: the office
 * collects more (round up) and pays out less (round down).
 */
function roundInOfficeFavor(amount: number, direction: 'collect' | 'pay'): number {
  // Snap first so floating point noise (e.g. 100 * 1.10 = 110.00000000000001)
  // does not skew the rounding.
  const snapped = Math.round(amount * SNAP_PRECISION) / SNAP_PRECISION;
  return direction === 'collect' ? Math.ceil(snapped) : Math.floor(snapped);
}

function priceEntry(type: string): PriceListEntry {
  const entry = PRICE_LIST[type];
  if (!entry) {
    throw new Error(`Unknown item type: ${type}`);
  }
  return entry;
}

function componentTotals(items: QuoteItem[]): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const item of items) {
    if (priceEntry(item.type).component) {
      totals[item.type] = (totals[item.type] ?? 0) + 1;
    }
  }
  return totals;
}

function componentPremium(type: string, seen: number, total: number): number {
  const blockItems = Math.floor(total / COMPONENT_TRIO_SIZE) * COMPONENT_TRIO_SIZE;
  return seen < blockItems
    ? COMPONENT_TRIO_PREMIUM / COMPONENT_TRIO_SIZE
    : priceEntry(type).basePremium;
}

/**
 * Per-item base premium. Components are grouped in blocks of three alike
 * components: each full block is offered at 60 G (i.e. 20 G per item in the
 * block), leftover components cost 25 G each.
 */
function basePremiums(items: QuoteItem[]): number[] {
  const totals = componentTotals(items);
  const seenByType: Record<string, number> = {};
  return items.map((item) => {
    const entry = priceEntry(item.type);
    if (!entry.component) {
      return entry.basePremium;
    }
    const seen = seenByType[item.type] ?? 0;
    seenByType[item.type] = seen + 1;
    return componentPremium(item.type, seen, totals[item.type]);
  });
}

function itemMultiplier(item: QuoteItem): number {
  let multiplier = 1;
  if (item.cursed) {
    multiplier += CURSED_SURCHARGE;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) {
    multiplier += HIGH_ENCHANTMENT_SURCHARGE;
  }
  return multiplier;
}

export interface Policy {
  items: QuoteItem[];
  insuranceSum: number;
  premium: number;
  /** Total cap for payouts on this policy. */
  cap: number;
  /** Payouts already made against this policy. */
  paidOut: number;
}

export class ClaimOffice {
  private readonly customer: Customer;

  /** Policies created by quote steps, indexed by step index. */
  private readonly policies = new Map<number, Policy>();

  /** Number of contracts (quote steps) concluded so far. */
  private contractsConcluded = 0;

  constructor(customer: Customer) {
    this.customer = customer;
  }

  quote(stepIndex: number, items: QuoteItem[]): QuoteResult {
    const sum = this.applyCustomerModifiers(this.riskAdjustedSum(items));
    const premium = roundInOfficeFavor(sum, 'collect') + PROCESSING_FEE;
    this.contractsConcluded += 1;
    this.registerPolicy(stepIndex, items, premium);
    return { premium };
  }

  private riskAdjustedSum(items: QuoteItem[]): number {
    const bases = basePremiums(items);
    let sum = 0;
    for (let i = 0; i < items.length; i += 1) {
      sum += bases[i] * itemMultiplier(items[i]);
    }
    return sum;
  }

  private applyCustomerModifiers(sum: number): number {
    let adjusted = sum;
    if (this.customer.yearsWithMHPCO >= LOYAL_YEARS) {
      adjusted *= 1 - LOYALTY_DISCOUNT;
    }
    const hadContractBefore =
      this.customer.yearsWithMHPCO > 0 || this.contractsConcluded > 0;
    if (!hadContractBefore) {
      // A first insurance carries the initial assessment surcharge.
      adjusted *= 1 + INITIAL_ASSESSMENT_SURCHARGE;
    } else {
      // Every contract after the first receives the repeat discount.
      adjusted *= 1 - REPEAT_CONTRACT_DISCOUNT;
    }
    return adjusted;
  }

  private registerPolicy(stepIndex: number, items: QuoteItem[], premium: number): void {
    const insuranceSum = items.reduce(
      (acc, item) => acc + priceEntry(item.type).insuranceValue,
      0,
    );
    this.policies.set(stepIndex, {
      items,
      insuranceSum,
      premium,
      cap: CAP_MULTIPLIER * insuranceSum,
      paidOut: 0,
    });
  }

  claim(step: ClaimStep): ClaimResult {
    const policy = this.policies.get(step.policy);
    if (!policy) {
      throw new Error(`No policy found for step index ${step.policy}`);
    }

    let reimbursed = 0;
    for (const damage of step.incident.damages) {
      priceEntry(damage.itemType);
      const insured = policy.items.find((i) => i.type === damage.itemType);
      const madeOfDragon =
        (insured?.material ?? '').toLowerCase().includes(DRAGON_MATERIAL);
      const enchantment = insured?.enchantment ?? 0;

      if (madeOfDragon) {
        // Damage to items made of dragon material is fully reimbursed.
        reimbursed += damage.amount;
      } else if (enchantment >= VERY_HIGH_ENCHANTMENT_LEVEL) {
        // Highly enchanted items (level >= 8) are reimbursed at 50 %.
        reimbursed += damage.amount * VERY_HIGH_ENCHANTMENT_REIMBURSEMENT;
      } else {
        reimbursed += damage.amount;
      }
    }

    reimbursed = roundInOfficeFavor(reimbursed, 'pay');

    // A deductible of 100 G applies per damage event.
    let payout = Math.max(0, reimbursed - DEDUCTIBLE);

    // The total payout per policy is capped at twice the insurance sum.
    const remainingBefore = policy.cap - policy.paidOut;
    payout = Math.min(payout, remainingBefore);

    policy.paidOut += payout;

    return { payout, remainingCap: policy.cap - policy.paidOut };
  }
}

export function runScenario(scenario: Scenario): ScenarioOutput {
  const office = new ClaimOffice(scenario.customer);
  const results: StepResult[] = [];
  scenario.steps.forEach((step, index) => {
    if (step.op === 'quote') {
      results.push(office.quote(index, step.items));
    } else if (step.op === 'claim') {
      results.push(office.claim(step));
    } else {
      throw new Error(`Unknown op: ${(step as { op: string }).op}`);
    }
  });
  return { results };
}
