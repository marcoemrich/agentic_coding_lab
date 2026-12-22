export type Item = {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
};

type Damage = { itemType: string; amount: number };

export type Scenario = {
  customer: { yearsWithMHPCO: number };
  steps: ({ op: "quote"; items: Item[] } | {
    op: "claim";
    policy: number;
    incident: { cause: string; damages: Damage[] };
  })[];
};

function itemBasePremium(item: Item): number {
  const basePremiums: Record<string, number> = {
    sword: 100, amulet: 60, staff: 80, potion: 40, rune: 25, moonstone: 25,
  };
  if (!Object.hasOwn(basePremiums, item.type)) throw new Error(`Unknown item type: ${item.type}`);
  return basePremiums[item.type];
}

function componentBlockPremium(items: Item[]): number | undefined {
  const blockSize = 3;
  const blockPremium = 60;
  if (items.length === blockSize && ["rune", "moonstone"].includes(items[0].type)) return blockPremium;
  return undefined;
}

function groupItemsByExactType(items: Item[]): Item[][] {
  const groups = new Map<string, Item[]>();
  for (const item of items) groups.set(item.type, [...(groups.get(item.type) ?? []), item]);
  return [...groups.values()];
}

function policyBasePremium(items: Item[]): number {
  return groupItemsByExactType(items).reduce((sum, group) => sum + (
    componentBlockPremium(group) ?? group.reduce((subtotal, item) => subtotal + itemBasePremium(item), 0)
  ), 0);
}

function initialAssessmentSurcharge(basePremium: number): number {
  const initialAssessment = 0.1;
  return basePremium * initialAssessment;
}

function roundPremiumUp(premium: number): number {
  return Math.ceil(premium);
}

function cursedRiskSurcharge(items: Item[]): number {
  const cursedRiskRate = 0.5;
  return items.reduce((sum, item) => sum + (item.cursed ? itemBasePremium(item) * cursedRiskRate : 0), 0);
}

function highEnchantmentRiskSurcharge(items: Item[]): number {
  const highEnchantmentThreshold = 5;
  const highEnchantmentRate = 0.3;
  return items.reduce((sum, item) => sum + (
    (item.enchantment ?? 0) >= highEnchantmentThreshold ? itemBasePremium(item) * highEnchantmentRate : 0
  ), 0);
}

function loyaltyDiscount(basePremium: number, yearsWithMHPCO: number): number {
  const loyaltyThreshold = 2;
  const loyaltyRate = 0.2;
  return yearsWithMHPCO >= loyaltyThreshold ? basePremium * loyaltyRate : 0;
}

function followUpContractDiscount(basePremium: number, hasPreviousContract: boolean): number {
  const followUpRate = 0.15;
  return hasPreviousContract ? basePremium * followUpRate : 0;
}

function quotePremium(items: Item[], yearsWithMHPCO: number, hasPreviousContract: boolean): number {
  const processingFee = 5;
  const base = policyBasePremium(items);
  const followUp = followUpContractDiscount(base, hasPreviousContract);
  const loyalty = loyaltyDiscount(base, yearsWithMHPCO);
  const cursedRisk = cursedRiskSurcharge(items);
  const enchantmentRisk = highEnchantmentRiskSurcharge(items);
  return roundPremiumUp(base + cursedRisk + enchantmentRisk + initialAssessmentSurcharge(base) - loyalty - followUp + processingFee);
}

function policyInsuranceSum(items: Item[]): number {
  const insuranceValues: Record<string, number> = {
    sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250,
  };
  return items.reduce((sum, item) => sum + insuranceValues[item.type], 0);
}

function policyClaimCap(items: Item[]): number {
  const capMultiplier = 2;
  return policyInsuranceSum(items) * capMultiplier;
}

function damageReimbursementRate(item: Item): number {
  const enchantmentThreshold = 8;
  const enchantedReimbursementRate = 0.5;
  return (item.enchantment ?? 0) >= enchantmentThreshold ? enchantedReimbursementRate : 1;
}

function requireNonNegativeDamageAmount(damageAmount: number): void {
  if (damageAmount < 0) throw new Error("Damage amount must not be negative");
}

function damageReimbursement(damageAmount: number, item: Item): number {
  const deductible = 100;
  return Math.max(0, damageAmount * damageReimbursementRate(item) - deductible);
}

function roundPayoutDown(payout: number): number {
  return Math.floor(payout);
}

function applyClaimCap(desiredPayout: number, cap: number): { payout: number; remainingCap: number } {
  const payout = roundPayoutDown(Math.min(desiredPayout, cap));
  return { payout, remainingCap: cap - payout };
}

function matchDamagesToInsuredItems(damages: Damage[], items: Item[]): { item: Item; amount: number }[] {
  const unmatchedItems = [...items];
  return damages.map((damage) => {
    const item = unmatchedItems.find((insured) => insured.type === damage.itemType);
    if (!item) throw new Error(`No insured item available for damage: ${damage.itemType}`);
    unmatchedItems.splice(unmatchedItems.indexOf(item), 1);
    return { item, amount: damage.amount };
  });
}

function settleClaim(damages: Damage[], cap: number, items: Item[]): { payout: number; remainingCap: number } {
  const desiredPayout = matchDamagesToInsuredItems(damages, items).reduce(
    (sum, damage) => {
      requireNonNegativeDamageAmount(damage.amount);
      return sum + damageReimbursement(damage.amount, damage.item);
    }, 0,
  );
  return applyClaimCap(desiredPayout, cap);
}

function createPolicyClaimSettlement() {
  const remainingCaps = new Map<number, number>();
  return (policyIndex: number, items: Item[], damages: Damage[]): { payout: number; remainingCap: number } => {
    const cap = remainingCaps.get(policyIndex) ?? policyClaimCap(items);
    const result = settleClaim(damages, cap, items);
    remainingCaps.set(policyIndex, result.remainingCap);
    return result;
  };
}

export function runScenario(scenario: Scenario): { results: Record<string, number>[] } {
  const settlePolicyClaim = createPolicyClaimSettlement();
  return { results: scenario.steps.map((step, index): Record<string, number> => {
    if (step.op === "quote") return { premium: quotePremium(step.items, scenario.customer.yearsWithMHPCO, index > 0) };
    const policy = scenario.steps[step.policy];
    if (policy.op !== "quote") throw new Error("Policy must reference a quote");
    return settlePolicyClaim(step.policy, policy.items, step.incident.damages);
  }) };
}
