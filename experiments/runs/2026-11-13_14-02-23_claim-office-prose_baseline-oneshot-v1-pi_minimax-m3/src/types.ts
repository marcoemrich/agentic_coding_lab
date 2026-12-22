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

export interface Customer {
  yearsWithMHPCO: number;
}

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export interface PolicyItem {
  type: string;
  basePremium: number;
  insuredValue: number;
  material: string;
  enchantment: number;
  cursed: boolean;
}

export interface Policy {
  items: PolicyItem[];
  insuranceSum: number;
  cap: number;
  paid: number;
}

export type StepResult = { premium: number } | { payout: number; remainingCap: number };
