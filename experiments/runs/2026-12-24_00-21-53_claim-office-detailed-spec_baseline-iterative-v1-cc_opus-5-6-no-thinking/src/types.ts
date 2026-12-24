import type { ItemType } from './catalog';

export interface Item {
  type: ItemType;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Damage {
  itemType: ItemType;
  amount: number;
}

export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  damages: Damage[];
}

export interface Scenario {
  yearsWithMHPCO: number;
  steps: (QuoteStep | ClaimStep)[];
}

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

/** Signals input that must be rejected as a whole. */
export class InvalidInputError extends Error {
  override name = 'InvalidInputError';
}
