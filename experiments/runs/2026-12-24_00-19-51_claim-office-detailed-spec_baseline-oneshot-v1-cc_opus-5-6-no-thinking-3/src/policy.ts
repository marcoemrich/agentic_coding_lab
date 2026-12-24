import { lookUp, type Item } from './catalog';

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const HALVING_ENCHANTMENT = 8;
const HALF = 0.5;

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

/**
 * Dragon material needs no case of its own: it is fully reimbursed like any
 * other item, and the 50 % clause takes precedence over it.
 * A damage below the deductible reimburses nothing; it never costs the customer.
 */
function reimburse(item: Item, amount: number): number {
  const rate = (item.enchantment ?? 0) >= HALVING_ENCHANTMENT ? HALF : 1;
  return Math.max(0, amount * rate - DEDUCTIBLE);
}

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: Item[]) {
    const insuranceSum = items.reduce((sum, { type }) => sum + lookUp(type).insuranceValue, 0);
    this.remainingCap = CAP_FACTOR * insuranceSum;
  }

  claim(damages: Damage[]): ClaimResult {
    const total = this.matchItems(damages).reduce(
      (sum, item, index) => sum + reimburse(item, damages[index].amount),
      0,
    );
    const payout = Math.floor(Math.min(total, this.remainingCap));
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }

  /**
   * Damages name only an item type, so the n-th damage of a type within a claim
   * is taken to concern the n-th insured item of that type.
   */
  private matchItems(damages: Damage[]): Item[] {
    const available = [...this.items];
    return damages.map(({ itemType, amount }) => {
      lookUp(itemType);
      if (amount < 0) throw new Error(`negative damage amount ${amount}`);
      const index = available.findIndex(({ type }) => type === itemType);
      if (index < 0) throw new Error(`more "${itemType}" damages than items covered by the policy`);
      return available.splice(index, 1)[0];
    });
  }
}
