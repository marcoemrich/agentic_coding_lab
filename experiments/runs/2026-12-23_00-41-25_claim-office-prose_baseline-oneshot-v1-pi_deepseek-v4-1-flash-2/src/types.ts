export type MainItemType = 'sword' | 'amulet' | 'staff' | 'potion';
export type ComponentType = 'rune' | 'moonstone';

export interface ItemInput {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Customer {
  yearsWithMHPCO: number;
}

export interface QuoteStep {
  op: 'quote';
  items: ItemInput[];
}

export interface DamageInput {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: DamageInput[];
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

export type StepResult = QuoteResult | ClaimResult;

export interface ScenarioOutput {
  results: StepResult[];
}

export interface PolicyItem {
  type: string;
  material?: string;
  enchantment: number;
  cursed: boolean;
  insuranceValue: number;
}

export interface Policy {
  items: PolicyItem[];
  insuranceSum: number;
  remainingCap: number;
}
