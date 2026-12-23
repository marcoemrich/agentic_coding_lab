export interface Customer {
  yearsWithMHPCO: number;
}

export interface ItemInput {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface DamageInput {
  itemType: string;
  amount: number;
}

export interface IncidentInput {
  cause: string;
  damages: DamageInput[];
}

export interface QuoteStep {
  op: 'quote';
  items: ItemInput[];
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: IncidentInput;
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

export interface Output {
  results: Result[];
}

export interface InsuredItem {
  type: string;
  material: string;
  enchantment: number;
  cursed: boolean;
  insuranceValue: number;
  basePremium: number;
}

export interface Policy {
  items: InsuredItem[];
  insuranceSum: number;
  remainingCap: number;
}
