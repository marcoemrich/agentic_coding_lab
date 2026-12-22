/**
 * MHPCO — Most Honorable Privileged Claims Office for
 * Magical Risks and Cursed Items.
 *
 * Core domain logic for quoting premiums and processing claims.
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

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export interface Policy {
  items: Item[];
  insuranceSum: number;
  cap: number;
  paidOut: number;
}

interface PriceEntry {
  value: number;
  premium: number;
}

/** MHPCO price list: insurance value and base premium per item type. */
const PRICE_LIST: Record<string, PriceEntry> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
  rune: { value: 250, premium: 25 },
  moonstone: { value: 250, premium: 25 },
};

const COMPONENT_TYPES = new Set(['rune', 'moonstone']);
const COMPONENT_VALUE = 250;
const COMPONENT_PREMIUM = 25;
/** A building block of 3 alike components is offered at a special premium. */
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;

const CURSED_SURCHARGE = 0.5;
const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
const HIGH_ENCHANTMENT_THRESHOLD = 5;
const LOYALTY_DISCOUNT = 0.2;
const LOYALTY_YEARS_THRESHOLD = 2;
const FIRST_INSURANCE_SURCHARGE = 0.1;
const REPEAT_CONTRACT_DISCOUNT = 0.15;
const PROCESSING_FEE = 5;

const DEDUCTIBLE = 100;
const CAP_MULTIPLIER = 2;
const VERY_HIGH_ENCHANTMENT_THRESHOLD = 8;
const VERY_HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;

function priceOf(type: string): PriceEntry {
  const entry = PRICE_LIST[type];
  if (entry) return entry;
  if (COMPONENT_TYPES.has(type)) {
    return { value: COMPONENT_VALUE, premium: COMPONENT_PREMIUM };
  }
  // Unknown item types are treated like components (conservative default).
  return { value: COMPONENT_VALUE, premium: COMPONENT_PREMIUM };
}

/** Round in the MHPCO's favor: the customer always pays whole G, rounded up. */
function roundPremiumInOfficeFavor(amount: number): number {
  return Math.ceil(amount - 1e-9);
}

/** Round in the MHPCO's favor: payouts are whole G, rounded down. */
function roundPayoutInOfficeFavor(amount: number): number {
  return Math.floor(amount + 1e-9);
}

/**
 * Base premiums per item, accounting for component building blocks:
 * every block of 3 alike components costs 60 G instead of 3 x 25 G.
 * Returns an array parallel to `items`.
 */
function basePremiums(items: Item[]): number[] {
  const bases = items.map((item) => priceOf(item.type).premium);

  // Group component indexes by their exact type ("alike").
  const byType = new Map<string, number[]>();
  items.forEach((item, index) => {
    if (!COMPONENT_TYPES.has(item.type)) return;
    const list = byType.get(item.type) ?? [];
    list.push(index);
    byType.set(item.type, list);
  });

  for (const indexes of byType.values()) {
    const fullBlocks = Math.floor(indexes.length / COMPONENT_BLOCK_SIZE);
    const blockMembers = fullBlocks * COMPONENT_BLOCK_SIZE;
    const blockShare = COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE;
    for (let i = 0; i < blockMembers; i++) {
      bases[indexes[i]] = blockShare;
    }
  }
  return bases;
}

/** Surcharge factor for a single item (cursed / highly enchanted). */
function itemRiskFactor(item: Item): number {
  let factor = 1;
  if (item.cursed) factor += CURSED_SURCHARGE;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD) {
    factor += HIGH_ENCHANTMENT_SURCHARGE;
  }
  return factor;
}

export function insuranceSumOf(items: Item[]): number {
  return items.reduce((sum, item) => sum + priceOf(item.type).value, 0);
}

/**
 * Quote a premium for a list of items.
 * `contractIndex` is the zero-based number of contracts this customer
 * has already concluded in the scenario (0 = first insurance).
 */
export function quotePremium(
  items: Item[],
  customer: Customer,
  contractIndex: number,
): number {
  const bases = basePremiums(items);
  const subtotal = items.reduce(
    (sum, item, i) => sum + bases[i] * itemRiskFactor(item),
    0,
  );

  let factor = 1;
  if (contractIndex === 0) {
    factor += FIRST_INSURANCE_SURCHARGE;
  } else {
    factor -= REPEAT_CONTRACT_DISCOUNT;
  }
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS_THRESHOLD) {
    factor -= LOYALTY_DISCOUNT;
  }

  return roundPremiumInOfficeFavor(subtotal * factor) + PROCESSING_FEE;
}

export function createPolicy(items: Item[]): Policy {
  const insuranceSum = insuranceSumOf(items);
  return {
    items,
    insuranceSum,
    cap: CAP_MULTIPLIER * insuranceSum,
    paidOut: 0,
  };
}

function isDragonMaterial(material: string | undefined): boolean {
  return material !== undefined && material.toLowerCase().includes('dragon');
}

/** Reimbursement ratio for a damage entry, based on the insured item. */
function reimbursementRatio(policy: Policy, damage: Damage): number {
  const item = policy.items.find((candidate) => candidate.type === damage.itemType);
  if (item && isDragonMaterial(item.material)) return 1;
  if (item && (item.enchantment ?? 0) >= VERY_HIGH_ENCHANTMENT_THRESHOLD) {
    return VERY_HIGH_ENCHANTMENT_REIMBURSEMENT;
  }
  return 1;
}

/** Process a damage claim against a policy. Mutates the policy's payout state. */
export function processClaim(policy: Policy, incident: Incident): ClaimResult {
  const gross = incident.damages.reduce(
    (sum, damage) => sum + damage.amount * reimbursementRatio(policy, damage),
    0,
  );

  const afterDeductible = Math.max(0, gross - DEDUCTIBLE);
  const remainingBefore = policy.cap - policy.paidOut;
  const payout = Math.min(roundPayoutInOfficeFavor(afterDeductible), remainingBefore);

  policy.paidOut += payout;
  return { payout, remainingCap: policy.cap - policy.paidOut };
}
