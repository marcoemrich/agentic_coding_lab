import { readFileSync } from 'node:fs';

const processingFee = 5;
const initialRate = 110;
const percent = 100;
const component = 25;
const basePremiums: Record<string, number> = {
  sword: 100, amulet: 60, staff: 80, potion: 40, rune: component, moonstone: component
};
type Item = { type: string; cursed?: boolean; enchantment?: number };

function unitPremium(type: string) {
  if (!Object.hasOwn(basePremiums, type)) throw new Error(`Unknown item: ${type}`);
  return basePremiums[type];
}

function basePremiumForType(type: string, count: number) {
  const unitPrice = unitPremium(type);
  const blockSize = 3;
  const blockPrice = 60;
  const isComponent = type === 'rune' || type === 'moonstone';
  if (isComponent && count === blockSize) return blockPrice;
  return count * unitPrice;
}

function policyBasePremium(items: Item[]) {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  let total = 0;
  for (const [type, count] of counts) {
    total += basePremiumForType(type, count);
  }
  return total;
}

function curseSurchargeInHundredths(item: Item) {
  const curseRate = 50;
  return item.cursed ? unitPremium(item.type) * curseRate : 0;
}

function enchantmentSurchargeInHundredths(item: Item) {
  const threshold = 5;
  const rate = 30;
  return (item.enchantment ?? 0) >= threshold ? unitPremium(item.type) * rate : 0;
}

function loyaltyDiscountPercent(years: number) {
  const loyaltyYears = 2;
  const discount = 20;
  return years >= loyaltyYears ? discount : 0;
}

function followUpDiscountPercent(followUp: boolean) {
  const discount = 15;
  return followUp ? discount : 0;
}

function quotePremium(items: Item[], years: number, followUp: boolean) {
  const base = policyBasePremium(items);
  const surcharges = items.reduce((sum, item) =>
    sum + curseSurchargeInHundredths(item) + enchantmentSurchargeInHundredths(item), 0);
  const rate = initialRate - loyaltyDiscountPercent(years) - followUpDiscountPercent(followUp);
  return Math.ceil((base * rate + surcharges) / percent) + processingFee;
}

type Damage = { itemType: string; amount: number };
type Step = { op: 'quote'; items: Item[] } | { op: 'claim'; policy: number; incident: { damages: Damage[] } };
type Scenario = { steps: Step[]; customer: { yearsWithMHPCO: number } };

function payoutAfterDeductible(reimbursement: number) {
  const deductible = 100;
  return Math.max(0, reimbursement - deductible);
}

function reimbursementRate(item: Item | undefined) {
  const threshold = 8;
  const reducedRate = 0.5;
  return (item?.enchantment ?? 0) >= threshold ? reducedRate : 1;
}

function takeCoveredItem(available: Item[], itemType: string) {
  const index = available.findIndex(item => item.type === itemType);
  if (index < 0) throw new Error(`Not covered: ${itemType}`);
  return available.splice(index, 1)[0];
}

function validateDamageAmount(amount: number) {
  if (amount < 0) throw new Error('Damage cannot be negative');
}

function incidentPayout(damages: Damage[], items: Item[]) {
  const available = [...items];
  const total = damages.reduce((sum, damage) => {
    validateDamageAmount(damage.amount);
    const item = takeCoveredItem(available, damage.itemType);
    return sum + payoutAfterDeductible(damage.amount * reimbursementRate(item));
  }, 0);
  return Math.floor(total);
}

const insuranceValues: Record<string, number> = {
  sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250
};

function initialPolicyCap(items: Item[]) {
  const multiplier = 2;
  const insuranceSum = items.reduce((sum, item) => sum + insuranceValues[item.type], 0);
  return multiplier * insuranceSum;
}

type Policy = { items: Item[]; remainingCap: number };

function settleClaim(policy: Policy, damages: Damage[]) {
  const payout = Math.min(policy.remainingCap, incidentPayout(damages, policy.items));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

const { steps, customer }: Scenario = JSON.parse(readFileSync(0, 'utf8'));
const policies = new Map<number, Policy>();
const results = steps.map((step, index) => {
  if (step.op === 'quote') {
    policies.set(index, { items: step.items, remainingCap: initialPolicyCap(step.items) });
    return { premium: quotePremium(step.items, customer.yearsWithMHPCO, index > 0) };
  }
  return settleClaim(policies.get(step.policy)!, step.incident.damages);
});
console.log(JSON.stringify({ results }));
