import { quotePremium, type Item } from "./office.js";

interface Quote {
  op: "quote";
  items: Item[];
}

interface Damage {
  itemType: string;
  amount: number;
}

interface Claim {
  op: "claim";
  policy: number;
  incident: { cause: string; damages: Damage[] };
}

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: (Quote | Claim)[];
}

const INSURANCE_VALUES = new Map(Object.entries({
  sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250,
}));

function initialPayoutCapFor(items: Item[]) {
  const PAYOUT_CAP_MULTIPLIER = 2;
  const insuranceSum = items.reduce((sum, item) => sum + (INSURANCE_VALUES.get(item.type) ?? 0), 0);
  return PAYOUT_CAP_MULTIPLIER * insuranceSum;
}

function damageReimbursement(amount: number, enchantment: number | undefined): number {
  const HALF_REIMBURSEMENT_THRESHOLD = 8;
  const HALF_REIMBURSEMENT_RATE = 0.5;
  return (enchantment ?? 0) >= HALF_REIMBURSEMENT_THRESHOLD ? amount * HALF_REIMBURSEMENT_RATE : amount;
}

function rejectNegativeDamageAmount(itemType: string, amount: number): void {
  if (amount < 0) throw new Error(`Negative damage amount for ${itemType}: ${amount}`);
}

function matchInsuredDamages(damages: Damage[], insuredItems: Item[]) {
  const byType = new Map<string, Item[]>();
  for (const item of insuredItems) {
    const items = byType.get(item.type) ?? [];
    items.push(item);
    byType.set(item.type, items);
  }
  const nextIndexByType = new Map<string, number>();
  return damages.map(({ itemType, amount }) => {
    rejectNegativeDamageAmount(itemType, amount);
    const index = nextIndexByType.get(itemType) ?? 0;
    const item = byType.get(itemType)?.[index];
    if (!item) throw new Error(`No matching insured item for damage: ${itemType}`);
    nextIndexByType.set(itemType, index + 1);
    return { item, amount };
  });
}

function reimbursementAfterDeductible(amount: number, enchantment: number | undefined): number {
  const DEDUCTIBLE_PER_DAMAGE = 100;
  return Math.max(0, damageReimbursement(amount, enchantment) - DEDUCTIBLE_PER_DAMAGE);
}

function uncappedClaimPayout(damages: { item: Item; amount: number }[]) {
  const total = damages.reduce(
    (sum, { item, amount }) => sum + reimbursementAfterDeductible(amount, item.enchantment),
    0,
  );
  return Math.floor(total);
}

function settleAgainstPolicyCap(remainingCap: number, uncappedPayout: number) {
  const payout = Math.min(remainingCap, uncappedPayout);
  return { payout, remainingCap: remainingCap - payout };
}

export function runScenario({ customer, steps }: Scenario) {
  const policies = new Map<number, { items: Item[]; remainingCap: number }>();
  return steps.map((step, index) => {
    if (step.op === "quote") {
      const premium = quotePremium(step.items, customer.yearsWithMHPCO, policies.size > 0);
      policies.set(index, { items: step.items, remainingCap: initialPayoutCapFor(step.items) });
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Unknown policy: ${step.policy}`);
    const insuredDamages = matchInsuredDamages(step.incident.damages, policy.items);
    const uncappedPayout = uncappedClaimPayout(insuredDamages);
    const settlement = settleAgainstPolicyCap(policy.remainingCap, uncappedPayout);
    policy.remainingCap = settlement.remainingCap;
    return settlement;
  });
}
