export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: { cause: string; damages: Damage[] };
}

export type Step = QuoteStep | ClaimStep;

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export type StepResult = QuoteResult | ClaimResult;

interface Policy {
  items: Item[];
  remainingCap: number;
}

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Step[];
}

interface Tariff {
  insuranceValue: number;
  basePremium: number;
}

const TARIFFS = new Map<string, Tariff>([
  ['sword', { insuranceValue: 1000, basePremium: 100 }],
  ['amulet', { insuranceValue: 600, basePremium: 60 }],
  ['staff', { insuranceValue: 800, basePremium: 80 }],
  ['potion', { insuranceValue: 400, basePremium: 40 }],
  ['rune', { insuranceValue: 250, basePremium: 25 }],
  ['moonstone', { insuranceValue: 250, basePremium: 25 }],
]);

const COMPONENT_TYPES = ['rune', 'moonstone'];
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

const PERCENT = 100;
const CURSED_PERCENT = 50;
const ENCHANTED_PERCENT = 30;
const ENCHANTED_MIN_LEVEL = 5;
const INITIAL_ASSESSMENT_PERCENT = 10;
const LOYALTY_PERCENT = 20;
const LOYALTY_MIN_YEARS = 2;
const FOLLOW_UP_PERCENT = 15;
const PROCESSING_FEE = 5;

const REDUCED_REIMBURSEMENT_MIN_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;
const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;

function tariffOf(type: string): Tariff {
  const tariff = TARIFFS.get(type);
  if (!tariff) throw new Error(`Unknown item type: ${type}`);
  return tariff;
}

const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);

const countOfType = (items: Item[], type: string): number =>
  items.filter((item) => item.type === type).length;

function policyBasePremium(items: Item[]): number {
  const individual = sum(items.map((item) => tariffOf(item.type).basePremium));
  const blockSavings = COMPONENT_TYPES.filter((type) => countOfType(items, type) === BLOCK_SIZE).map(
    (type) => BLOCK_SIZE * tariffOf(type).basePremium - BLOCK_PREMIUM,
  );
  return individual - sum(blockSavings);
}

function itemSurchargePercent({ cursed = false, enchantment = 0 }: Item): number {
  return (
    (cursed ? CURSED_PERCENT : 0) +
    (enchantment >= ENCHANTED_MIN_LEVEL ? ENCHANTED_PERCENT : 0)
  );
}

function policyModifierPercent(yearsWithMHPCO: number, isFollowUp: boolean): number {
  return (
    INITIAL_ASSESSMENT_PERCENT -
    (yearsWithMHPCO >= LOYALTY_MIN_YEARS ? LOYALTY_PERCENT : 0) -
    (isFollowUp ? FOLLOW_UP_PERCENT : 0)
  );
}

function quotePremium(items: Item[], modifierPercent: number): number {
  // Work in hundredths of a G so that percentages stay exact integers.
  const policyWide = policyBasePremium(items) * (PERCENT + modifierPercent);
  const itemSurcharges = sum(
    items.map((item) => tariffOf(item.type).basePremium * itemSurchargePercent(item)),
  );
  return Math.ceil((policyWide + itemSurcharges) / PERCENT) + PROCESSING_FEE;
}

function createPolicy(items: Item[]): Policy {
  const insuranceSum = sum(items.map((item) => tariffOf(item.type).insuranceValue));
  return { items, remainingCap: CAP_FACTOR * insuranceSum };
}

// Dragon material needs no rule of its own: it is reimbursed in full like any
// other item, and the reduced rate for high enchantment takes precedence.
function reimbursement({ enchantment = 0 }: Item, amount: number): number {
  const rate = enchantment >= REDUCED_REIMBURSEMENT_MIN_LEVEL ? REDUCED_REIMBURSEMENT_RATE : 1;
  return Math.max(0, amount * rate - DEDUCTIBLE);
}

function assertValidDamage({ itemType, amount }: Damage): void {
  tariffOf(itemType);
  if (!(amount >= 0)) throw new Error(`Invalid damage amount: ${amount}`);
}

// A damage names only an item type, so the n-th damage of a type is attributed
// to the n-th insured item of that type.
function reimbursements(items: Item[], damages: Damage[]): number[] {
  const undamaged = [...items];
  return damages.map((damage) => {
    assertValidDamage(damage);
    const { itemType, amount } = damage;
    const index = undamaged.findIndex((item) => item.type === itemType);
    if (index < 0) throw new Error(`Damage not covered by the policy: ${itemType}`);
    const [item] = undamaged.splice(index, 1);
    return reimbursement(item, amount);
  });
}

function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  const total = Math.floor(sum(reimbursements(policy.items, damages)));
  const payout = Math.min(total, policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

export function processScenario({ customer, steps }: Scenario): { results: StepResult[] } {
  const policies = new Map<number, Policy>();

  const processQuote = ({ items }: QuoteStep, index: number): QuoteResult => {
    const modifierPercent = policyModifierPercent(customer.yearsWithMHPCO, policies.size > 0);
    policies.set(index, createPolicy(items));
    return { premium: quotePremium(items, modifierPercent) };
  };

  const processClaim = ({ policy: policyIndex, incident }: ClaimStep): ClaimResult => {
    const policy = policies.get(policyIndex);
    if (!policy) throw new Error(`No policy was created by step ${policyIndex}`);
    return settleClaim(policy, incident.damages);
  };

  const processStep = (step: Step, index: number): StepResult => {
    switch (step.op) {
      case 'quote':
        return processQuote(step, index);
      case 'claim':
        return processClaim(step);
      default:
        throw new Error(`Unknown operation: ${(step as { op: unknown }).op}`);
    }
  };

  return { results: steps.map(processStep) };
}
