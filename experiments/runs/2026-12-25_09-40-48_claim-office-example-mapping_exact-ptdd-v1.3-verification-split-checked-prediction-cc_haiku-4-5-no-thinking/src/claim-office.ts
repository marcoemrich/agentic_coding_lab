export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface QuoteInput {
  op: "quote";
  items: Item[];
}

export interface DamageEntry {
  itemType: string;
  amount: number;
}

export interface ClaimInput {
  op: "claim";
  policy: number;
  incident: {
    cause: string;
    damages: DamageEntry[];
  };
}

export interface Customer {
  yearsWithMHPCO: number;
}

export interface ScenarioInput {
  customer: Customer;
  steps: (QuoteInput | ClaimInput)[];
}

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export interface ScenarioOutput {
  results: (QuoteResult | ClaimResult)[];
}

const ITEM_BASE_PREMIUMS: { [key: string]: number } = {
  sword: 100,
  amulet: 60,
  staff: 80,
  potion: 40,
  rune: 25,
  moonstone: 25,
};

function computeBaseItemPremium(items: Item[]): number {
  const isComponent = (type: string) => ["rune", "moonstone"].includes(type);

  // Group components by type
  const componentsByType: { [key: string]: number } = {};
  let mainItemsPremium = 0;

  for (const item of items) {
    if (isComponent(item.type)) {
      componentsByType[item.type] = (componentsByType[item.type] || 0) + 1;
    } else {
      mainItemsPremium += ITEM_BASE_PREMIUMS[item.type] || 0;
    }
  }

  // Apply building blocks for components: exactly 3 alike gets 60 G (block rate), otherwise 25 G each
  let componentsPremium = 0;
  for (const [type, count] of Object.entries(componentsByType)) {
    if (count === 3) {
      componentsPremium += 60; // block rate applies only for exactly 3
    } else {
      componentsPremium += count * 25; // standard rate
    }
  }

  return mainItemsPremium + componentsPremium;
}

export function quote(customer: Customer, items: Item[], isFirstContract: boolean): number {
  if (items.length === 0) {
    return 5; // processing fee only
  }

  let basePremium = computeBaseItemPremium(items);

  // Apply item-specific surcharges (cursed, high enchantment)
  for (const item of items) {
    const itemBase = ITEM_BASE_PREMIUMS[item.type] || 0;
    if (item.cursed) {
      basePremium += itemBase * 0.5; // 50% cursed surcharge
    }
    if (item.enchantment !== undefined && item.enchantment >= 5) {
      basePremium += itemBase * 0.3; // 30% high enchantment surcharge
    }
  }

  // Apply policy-wide modifiers on the policy base premium
  let premiumWithModifiers = basePremium;

  // First insurance: 10% surcharge on policy base premium
  premiumWithModifiers += basePremium * 0.1;

  // Loyalty discount: 20% on policy base premium if customer has >= 2 years
  if (customer.yearsWithMHPCO >= 2) {
    premiumWithModifiers -= basePremium * 0.2;
  }

  // Follow-up contract discount: 15% on policy base premium (applies if not first contract)
  if (!isFirstContract) {
    premiumWithModifiers -= basePremium * 0.15;
  }

  const totalPremium = premiumWithModifiers + 5; // processing fee added at the very end
  return Math.ceil(totalPremium);
}

export function claim(customer: Customer, items: Item[], damages: DamageEntry[]): { payout: number; remainingCap: number } {
  const DEDUCTIBLE = 100;

  // Map items by type for quick lookup
  const itemsByType: { [key: string]: Item } = {};
  for (const item of items) {
    if (!itemsByType[item.type]) {
      itemsByType[item.type] = item;
    }
  }

  let totalPayout = 0;
  for (const damage of damages) {
    const item = itemsByType[damage.itemType];
    if (!item) {
      continue; // Item not in policy
    }

    let reimbursement = damage.amount;

    // Apply damage reduction clauses
    if (item.material === "dragon") {
      reimbursement = damage.amount; // Full reimbursement
    } else if (item.enchantment !== undefined && item.enchantment >= 8) {
      reimbursement = damage.amount * 0.5; // 50% reimbursement
    }

    // Apply deductible
    const itemPayout = Math.max(0, reimbursement - DEDUCTIBLE);
    totalPayout += itemPayout;
  }

  // Calculate insurance sum for cap
  let insuranceSum = 0;
  for (const item of items) {
    if (item.type === "rune" || item.type === "moonstone") {
      insuranceSum += 250;
    } else {
      const values: { [key: string]: number } = {
        sword: 1000,
        amulet: 600,
        staff: 800,
        potion: 400,
      };
      insuranceSum += values[item.type] || 0;
    }
  }

  const cap = insuranceSum * 2;

  return { payout: Math.floor(totalPayout), remainingCap: cap - totalPayout };
}

export interface Policy {
  items: Item[];
  insuranceSum: number;
  cap: number;
  capUsed: number;
}

export function parseInput(input: ScenarioInput): ScenarioOutput {
  const results: (QuoteResult | ClaimResult)[] = [];
  const policies: Policy[] = [];

  for (const step of input.steps) {
    if (step.op === "quote") {
      const premium = quote(input.customer, step.items, results.length === 0);
      results.push({ premium });

      // Store the policy for later claims
      let insuranceSum = 0;
      for (const item of step.items) {
        if (item.type === "rune" || item.type === "moonstone") {
          insuranceSum += 250;
        } else {
          const values: { [key: string]: number } = {
            sword: 1000,
            amulet: 600,
            staff: 800,
            potion: 400,
          };
          insuranceSum += values[item.type] || 0;
        }
      }
      policies.push({
        items: step.items,
        insuranceSum,
        cap: insuranceSum * 2,
        capUsed: 0,
      });
    } else if (step.op === "claim") {
      const policy = policies[step.policy];
      const { payout, remainingCap } = claim(input.customer, policy.items, step.incident.damages);
      results.push({ payout, remainingCap });
      policy.capUsed += payout;
    }
  }

  return { results };
}
