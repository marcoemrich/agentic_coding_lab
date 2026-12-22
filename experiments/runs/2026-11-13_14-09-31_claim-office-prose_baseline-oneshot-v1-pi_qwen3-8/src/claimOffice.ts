// Core business rules of the MHPCO.
//
// Rounding rule: "All amounts are rounded to whole G in the MHPCO's
// favor." The Office collects premiums and pays out claims, so premiums
// are rounded up (ceil) and payouts are rounded down (floor).

import type {
  ClaimResult,
  Customer,
  Item,
  QuoteResult,
  Scenario,
  ScenarioOutput,
  Step,
  StepResult,
} from './model.js';

// ---------------------------------------------------------------------
// Price list
// ---------------------------------------------------------------------

interface PriceListEntry {
  insuredValue: number;
  basePremium: number;
}

export const PRICE_LIST: Record<string, PriceListEntry> = {
  sword: { insuredValue: 1000, basePremium: 100 },
  amulet: { insuredValue: 600, basePremium: 60 },
  staff: { insuredValue: 800, basePremium: 80 },
  potion: { insuredValue: 400, basePremium: 40 },
  // Components
  rune: { insuredValue: 250, basePremium: 25 },
  moonstone: { insuredValue: 250, basePremium: 25 },
};

const COMPONENT_TYPES = new Set(['rune', 'moonstone']);
/** Building block of 3 alike components: special base premium of 60 G. */
const TRIPLE_SIZE = 3;
const TRIPLE_PREMIUM = 60;
const COMPONENT_BASE_PREMIUM = 25;

const CURSED_SURCHARGE = 0.5;
const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
const HIGH_ENCHANTMENT_LEVEL = 5;
const LOYALTY_DISCOUNT = 0.2;
const LOYALTY_MIN_YEARS = 2;
const INITIAL_ASSESSMENT_SURCHARGE = 0.1;
const REPEAT_CONTRACT_DISCOUNT = 0.15;
const PROCESSING_FEE = 5;

const DEDUCTIBLE = 100;
const CAP_MULTIPLIER = 2;
const HIGH_CLAIM_ENCHANTMENT_LEVEL = 8;
const DRAGON_MATERIAL = 'dragon';

const EPSILON = 1e-6;

/** Round up to whole G, compensating for floating-point noise. */
function roundUp(value: number): number {
  return Math.ceil(value - EPSILON);
}

/** Round down to whole G, compensating for floating-point noise. */
function roundDown(value: number): number {
  return Math.floor(value + EPSILON);
}

// ---------------------------------------------------------------------
// Quoting
// ---------------------------------------------------------------------

/**
 * Risk factor for a single item: cursed items add a 50 % surcharge,
 * highly enchanted items (enchantment >= 5) add a 30 % surcharge.
 */
function itemRiskFactor(item: Item): number {
  let factor = 1;
  if (item.cursed) {
    factor += CURSED_SURCHARGE;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) {
    factor += HIGH_ENCHANTMENT_SURCHARGE;
  }
  return factor;
}

/**
 * Base premium per item. Components grouped in threes of the same type
 * are offered at a special base premium of 60 G per triple; the
 * remaining components keep the regular 25 G base premium.
 */
function basePremiums(items: Item[]): number[] {
  const bases = new Array<number>(items.length).fill(0);
  // Count how many full triples each component type forms, then assign
  // the reduced per-item share (60 / 3) to the first items of each type.
  const remainingTripleItems = new Map<string, number>();
  for (const type of COMPONENT_TYPES) {
    const count = items.filter((i) => i.type === type).length;
    remainingTripleItems.set(type, Math.floor(count / TRIPLE_SIZE) * TRIPLE_SIZE);
  }
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (COMPONENT_TYPES.has(item.type)) {
      const tripleItems = remainingTripleItems.get(item.type) ?? 0;
      if (tripleItems > 0) {
        bases[i] = TRIPLE_PREMIUM / TRIPLE_SIZE;
        remainingTripleItems.set(item.type, tripleItems - 1);
      } else {
        bases[i] = COMPONENT_BASE_PREMIUM;
      }
    } else {
      bases[i] = PRICE_LIST[item.type]?.basePremium ?? 0;
    }
  }
  return bases;
}

/** Sum of insured values of a list of items. */
export function insuranceSum(items: Item[]): number {
  return items.reduce(
    (sum, item) => sum + (PRICE_LIST[item.type]?.insuredValue ?? 0),
    0,
  );
}

/**
 * Compute the premium for a quote.
 *
 * @param contractNumber 1-based number of the contract this customer
 *   has concluded with the MHPCO (the first quote is contract 1).
 */
export function computePremium(
  customer: Customer,
  items: Item[],
  contractNumber: number,
): number {
  const bases = basePremiums(items);
  let premium = 0;
  for (let i = 0; i < items.length; i++) {
    premium += bases[i] * itemRiskFactor(items[i]);
  }

  // Long-standing customers receive a 20 % loyalty discount.
  if (customer.yearsWithMHPCO >= LOYALTY_MIN_YEARS) {
    premium *= 1 - LOYALTY_DISCOUNT;
  }

  // A first insurance carries a 10 % initial assessment surcharge;
  // every contract after the first receives a 15 % discount.
  if (contractNumber === 1) {
    premium *= 1 + INITIAL_ASSESSMENT_SURCHARGE;
  } else {
    premium *= 1 - REPEAT_CONTRACT_DISCOUNT;
  }

  // Round to whole G in the MHPCO's favor, then add the processing fee.
  return roundUp(premium) + PROCESSING_FEE;
}

// ---------------------------------------------------------------------
// Claims
// ---------------------------------------------------------------------

interface Policy {
  items: Item[];
  insuranceSum: number;
  remainingCap: number;
}

/**
 * Reimbursement factor for damage to an insured item. Items made of
 * dragon material are fully reimbursed; damage to items with
 * enchantment level >= 8 is reimbursed at 50 %.
 */
function reimbursementFactor(insured: Item | undefined): number {
  if (!insured) {
    // Damage to an item that is not insured under the policy is not
    // reimbursed.
    return 0;
  }
  if (insured.material?.toLowerCase() === DRAGON_MATERIAL) {
    return 1;
  }
  if ((insured.enchantment ?? 0) >= HIGH_CLAIM_ENCHANTMENT_LEVEL) {
    return 0.5;
  }
  return 1;
}

// ---------------------------------------------------------------------
// Scenario processing
// ---------------------------------------------------------------------

export function runScenario(scenario: Scenario): ScenarioOutput {
  const policies = new Map<number, Policy>();
  let contractNumber = 0;
  const results: StepResult[] = [];

  scenario.steps.forEach((step: Step, index: number) => {
    if (step.op === 'quote') {
      contractNumber += 1;
      const premium = computePremium(
        scenario.customer,
        step.items,
        contractNumber,
      );
      const sum = insuranceSum(step.items);
      policies.set(index, {
        items: step.items,
        insuranceSum: sum,
        remainingCap: CAP_MULTIPLIER * sum,
      });
      const result: QuoteResult = { premium };
      results.push(result);
      return;
    }

    if (step.op === 'claim') {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(
          `claim at step ${index} refers to unknown policy ${step.policy}`,
        );
      }
      let reimbursed = 0;
      for (const damage of step.incident.damages) {
        const insured = policy.items.find(
          (item) => item.type === damage.itemType,
        );
        reimbursed += damage.amount * reimbursementFactor(insured);
      }
      // A deductible of 100 G applies per damage event.
      let payout = Math.max(0, reimbursed - DEDUCTIBLE);
      // Round to whole G in the MHPCO's favor (round down payouts)…
      payout = roundDown(payout);
      // …and cap the total payout per policy at twice the insurance sum.
      payout = Math.min(payout, policy.remainingCap);
      policy.remainingCap -= payout;
      const result: ClaimResult = {
        payout,
        remainingCap: policy.remainingCap,
      };
      results.push(result);
      return;
    }

    throw new Error(`unknown op at step ${index}`);
  });

  return { results };
}
