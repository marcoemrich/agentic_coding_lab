/**
 * MHPCO — Most Honorable Privileged Claims Office
 * for Magical Risks and Cursed Items.
 *
 * Domain logic for quoting premiums and processing damage claims.
 *
 * Rounding rule: all amounts are rounded to whole G in the MHPCO's favor,
 * i.e. premiums are rounded up and payouts are rounded down.
 */

export interface Customer {
  yearsWithMHPCO: number;
}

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

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

/** Price list: insured value and base premium per item type. */
const PRICE_LIST: Record<string, { insuredValue: number; basePremium: number }> = {
  sword: { insuredValue: 1000, basePremium: 100 },
  amulet: { insuredValue: 600, basePremium: 60 },
  staff: { insuredValue: 800, basePremium: 80 },
  potion: { insuredValue: 400, basePremium: 40 },
  rune: { insuredValue: 250, basePremium: 25 },
  moonstone: { insuredValue: 250, basePremium: 25 },
};

const COMPONENT_TYPES = new Set(["rune", "moonstone"]);

/** A building block of 3 alike components costs 60 G instead of 3 × 25 G. */
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

const CURSED_SURCHARGE = 1.5; // +50 %
const HIGH_ENCHANTMENT_SURCHARGE = 1.3; // +30 %, enchantment level >= 5
const HIGH_ENCHANTMENT_THRESHOLD = 5;
const LOYALTY_DISCOUNT = 0.8; // -20 %, >= 2 years with MHPCO
const LOYALTY_YEARS = 2;
const FIRST_INSURANCE_SURCHARGE = 1.1; // +10 % initial assessment
const REPEAT_CONTRACT_DISCOUNT = 0.85; // -15 % on each contract after the first
const PROCESSING_FEE = 5;

const DEDUCTIBLE = 100; // per damage event
const CAP_MULTIPLIER = 2; // payout cap = 2 × insurance sum
const VERY_HIGH_ENCHANTMENT_THRESHOLD = 8; // reimbursed at 50 %
const VERY_HIGH_ENCHANTMENT_RATE = 0.5;

/** Small epsilon so exact decimal results are not rounded the wrong way by float error. */
const EPS = 1e-9;

/** Round up (MHPCO's favor when the customer pays). */
function roundUp(amount: number): number {
  return Math.ceil(amount - EPS);
}

/** Round down (MHPCO's favor when the office pays). */
function roundDown(amount: number): number {
  return Math.floor(amount + EPS);
}

function isComponent(item: Item): boolean {
  return COMPONENT_TYPES.has(item.type);
}

/**
 * Base premium share for each item. Components that form a building block
 * of 3 alike share the special block premium of 60 G (20 G each); leftover
 * components keep the regular 25 G base premium.
 */
function basePremiumShares(items: Item[]): number[] {
  const shares = new Array<number>(items.length).fill(0);
  const componentIndices = new Map<string, number[]>();

  items.forEach((item, index) => {
    if (isComponent(item)) {
      const list = componentIndices.get(item.type) ?? [];
      list.push(index);
      componentIndices.set(item.type, list);
    } else {
      const entry = PRICE_LIST[item.type];
      if (!entry) throw new Error(`Unknown item type: ${item.type}`);
      shares[index] = entry.basePremium;
    }
  });

  for (const indices of componentIndices.values()) {
    indices.forEach((index, position) => {
      shares[index] =
        position < Math.floor(indices.length / BLOCK_SIZE) * BLOCK_SIZE
          ? BLOCK_BASE_PREMIUM / BLOCK_SIZE
          : PRICE_LIST[items[index].type].basePremium;
    });
  }

  return shares;
}

/** Total insurance sum of a list of items (components count 250 G each). */
export function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => {
    const entry = PRICE_LIST[item.type];
    if (!entry) throw new Error(`Unknown item type: ${item.type}`);
    return sum + entry.insuredValue;
  }, 0);
}

/**
 * Quote the premium for a list of items.
 *
 * Per item, the base premium is surcharged for cursed items (+50 %) and
 * highly enchanted items (+30 %, enchantment >= 5). The subtotal then
 * receives the loyalty discount (-20 % for >= 2 years with MHPCO) and
 * either the first-insurance surcharge (+10 %) or the repeat-contract
 * discount (-15 %). Finally the 5 G processing fee is added and the total
 * is rounded up to whole G.
 */
export function quotePremium(
  customer: Customer,
  items: Item[],
  isFirstInsurance: boolean,
): number {
  const shares = basePremiumShares(items);

  let subtotal = 0;
  items.forEach((item, index) => {
    let premium = shares[index];
    if (item.cursed) premium *= CURSED_SURCHARGE;
    if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD) {
      premium *= HIGH_ENCHANTMENT_SURCHARGE;
    }
    subtotal += premium;
  });

  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) subtotal *= LOYALTY_DISCOUNT;
  subtotal *= isFirstInsurance ? FIRST_INSURANCE_SURCHARGE : REPEAT_CONTRACT_DISCOUNT;

  return roundUp(subtotal + PROCESSING_FEE);
}

/**
 * A policy created by a quote step. Tracks the remaining payout cap
 * (twice the insurance sum) across claims.
 */
export class Policy {
  readonly items: Item[];
  readonly cap: number;
  private remaining: number;

  constructor(items: Item[]) {
    this.items = items;
    this.cap = CAP_MULTIPLIER * insuranceSum(items);
    this.remaining = this.cap;
  }

  get remainingCap(): number {
    return this.remaining;
  }

  /**
   * Process a damage claim. A deductible of 100 G applies per damage
   * event. Damage to items with enchantment level >= 8 is reimbursed at
   * 50 %; damage to items made of dragon material is fully reimbursed.
   * The payout is limited by the remaining policy cap.
   */
  claim(damages: Damage[]): ClaimResult {
    let assessed = 0;

    for (const damage of damages) {
      const item = this.items.find((candidate) => candidate.type === damage.itemType);
      const isDragon = item?.material?.toLowerCase().includes("dragon") ?? false;
      const isVeryHighlyEnchanted = (item?.enchantment ?? 0) >= VERY_HIGH_ENCHANTMENT_THRESHOLD;

      let amount = damage.amount;
      if (!isDragon && isVeryHighlyEnchanted) {
        amount = roundDown(damage.amount * VERY_HIGH_ENCHANTMENT_RATE);
      }
      assessed += amount;
    }

    const afterDeductible = Math.max(0, assessed - DEDUCTIBLE);
    const payout = Math.min(afterDeductible, this.remaining);
    this.remaining -= payout;

    return { payout, remainingCap: this.remaining };
  }
}
