// MHPCO Claim Office — core policy logic.
//
// The Most Honorable Privileged Claims Office for Magical Risks and Cursed
// Items insures magical items (swords, amulets, staves, potions) and their
// components (runes, moonstones). Two operations are supported: quoting a
// premium for a list of items, and processing damage claims against a policy.

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Customer {
  yearsWithMHPCO: number;
}

export interface DamageEntry {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: DamageEntry[];
}

export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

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

export type Result = QuoteResult | ClaimResult;

export interface ScenarioResult {
  results: Result[];
}

// ---------------------------------------------------------------------------
// Price list
// ---------------------------------------------------------------------------

const BASE_PREMIUMS: Record<string, number> = {
  sword: 100,
  amulet: 60,
  staff: 80,
  potion: 40,
  rune: 25,
  moonstone: 25,
};

const INSURANCE_VALUES: Record<string, number> = {
  sword: 1000,
  amulet: 600,
  staff: 800,
  potion: 400,
  rune: 250,
  moonstone: 250,
};

const MAIN_TYPES = new Set(['sword', 'amulet', 'staff', 'potion']);
const COMPONENT_TYPES = new Set(['rune', 'moonstone']);

// ---------------------------------------------------------------------------
// Premium modifiers
// ---------------------------------------------------------------------------

const CURSED_SURCHARGE = 0.5;
const ENCHANT_THRESHOLD = 5;
const ENCHANT_SURCHARGE = 0.3;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 0.2;
const FIRST_SURCHARGE = 0.1;
const REPEAT_DISCOUNT = 0.15;
const PROCESSING_FEE = 5;

// A building block of 3 alike components is priced at a special base premium.
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const COMPONENT_BASE_PREMIUM = 25;
const PLAIN_FACTOR = 1;

// ---------------------------------------------------------------------------
// Claim parameters
// ---------------------------------------------------------------------------

const DEDUCTIBLE = 100;
const HIGH_ENCHANT_THRESHOLD = 8;
const HIGH_ENCHANT_RATE = 0.5;
const FULL_RATE = 1;
const DRAGON_MATERIAL = 'dragon';
const CAP_FACTOR = 2;

// Absorbs binary floating-point drift (e.g. 100 * 1.1 === 110.00000000000001)
// without swamping any genuine fractional G (finest grain is >= 1e-4).
const ROUND_EPSILON = 1e-9;

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function basePremiumFor(type: string): number {
  return BASE_PREMIUMS[type] ?? 0;
}

function insuranceValueFor(type: string): number {
  return INSURANCE_VALUES[type] ?? 0;
}

function isMain(item: Item): boolean {
  return MAIN_TYPES.has(item.type);
}

function isComponent(item: Item): boolean {
  return COMPONENT_TYPES.has(item.type);
}

function enchantmentOf(item: Item): number {
  return item.enchantment ?? 0;
}

// Per-item risk surcharge: cursed items +50%, highly enchanted (+30%).
// Surcharges stack multiplicatively on the item's base premium.
function surchargeFactor(item: Item): number {
  let factor = 1;
  if (item.cursed) factor *= 1 + CURSED_SURCHARGE;
  if (enchantmentOf(item) >= ENCHANT_THRESHOLD) factor *= 1 + ENCHANT_SURCHARGE;
  return factor;
}

// ---------------------------------------------------------------------------
// Quoting
// ---------------------------------------------------------------------------

function mainPremium(items: Item[]): number {
  return items
    .filter(isMain)
    .reduce((sum, item) => sum + basePremiumFor(item.type) * surchargeFactor(item), 0);
}

// Price one group of alike components, honouring the 3-alike building block.
function componentPremium(factors: number[]): number {
  const plain = factors.filter((f) => f === PLAIN_FACTOR).length;
  const blocks = Math.floor(plain / BLOCK_SIZE);
  const remainder = plain % BLOCK_SIZE;
  let total = blocks * BLOCK_PREMIUM + remainder * COMPONENT_BASE_PREMIUM;
  for (const factor of factors) {
    if (factor !== PLAIN_FACTOR) total += COMPONENT_BASE_PREMIUM * factor;
  }
  return total;
}

function componentPremiums(items: Item[]): number {
  const byType = new Map<string, number[]>();
  for (const item of items) {
    if (!isComponent(item)) continue;
    const factors = byType.get(item.type) ?? [];
    factors.push(surchargeFactor(item));
    byType.set(item.type, factors);
  }
  let total = 0;
  for (const factors of byType.values()) total += componentPremium(factors);
  return total;
}

function basePremium(items: Item[]): number {
  return mainPremium(items) + componentPremiums(items);
}

// Compute the whole premium for one contract, rounded up to the MHPCO's favor.
export function computePremium(
  customer: Customer,
  isFirstContract: boolean,
  items: Item[],
): number {
  let premium = basePremium(items);
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) premium *= 1 - LOYALTY_DISCOUNT;
  premium *= isFirstContract ? 1 + FIRST_SURCHARGE : 1 - REPEAT_DISCOUNT;
  premium += PROCESSING_FEE;
  return Math.ceil(premium - ROUND_EPSILON);
}

// ---------------------------------------------------------------------------
// Policies & claims
// ---------------------------------------------------------------------------

interface Policy {
  items: Item[];
  insuranceSum: number;
  remainingCap: number;
}

function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce(
    (sum, item) => sum + insuranceValueFor(item.type),
    0,
  );
  return { items, insuranceSum, remainingCap: insuranceSum * CAP_FACTOR };
}

// Reimbursement rate for damage to an item of the given type:
//   - enchantment level >= 8  -> 50%
//   - dragon material          -> 100% (full)
//   - otherwise                -> 100% (full)
function reimburseRate(items: Item[], itemType: string): number {
  const item = items.find((i) => i.type === itemType);
  if (!item) return FULL_RATE;
  let rate = FULL_RATE;
  if (enchantmentOf(item) >= HIGH_ENCHANT_THRESHOLD) rate = HIGH_ENCHANT_RATE;
  if (item.material === DRAGON_MATERIAL) rate = FULL_RATE;
  return rate;
}

// Process one damage event against a policy, mutating the policy's cap.
export function processClaim(policy: Policy, incident: Incident): ClaimResult {
  const gross = incident.damages.reduce(
    (sum, damage) => sum + damage.amount * reimburseRate(policy.items, damage.itemType),
    0,
  );
  const net = Math.max(0, gross - DEDUCTIBLE);
  const payout = Math.floor(Math.min(net, policy.remainingCap) + ROUND_EPSILON);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

// ---------------------------------------------------------------------------
// Orchestration
// ---------------------------------------------------------------------------

export function run(scenario: Scenario): ScenarioResult {
  const results: Result[] = [];
  const policies = new Map<number, Policy>();
  let contracts = 0;
  for (let i = 0; i < scenario.steps.length; i++) {
    const step = scenario.steps[i];
    if (step.op === 'quote') {
      results.push({ premium: computePremium(scenario.customer, contracts === 0, step.items) });
      policies.set(i, createPolicy(step.items));
      contracts += 1;
    } else {
      const policy = policies.get(step.policy);
      results.push(policy ? processClaim(policy, step.incident) : { payout: 0, remainingCap: 0 });
    }
  }
  return { results };
}
