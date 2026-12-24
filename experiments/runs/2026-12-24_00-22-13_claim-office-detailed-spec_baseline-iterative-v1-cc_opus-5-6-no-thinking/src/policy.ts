import { InvalidInputError } from './errors';
import { CATALOGUE, hasEnchantmentOfAtLeast, type Item } from './items';

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const HALF_REIMBURSED_ENCHANTMENT = 8;
const HALF = 0.5;

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

// The dragon material clause (full reimbursement) needs no branch: it yields to
// the 50 % clause, and items to which no clause applies are fully reimbursed too.
function reimbursement(item: Item, amount: number): number {
  const rate = hasEnchantmentOfAtLeast(item, HALF_REIMBURSED_ENCHANTMENT) ? HALF : 1;
  return Math.max(0, amount * rate - DEDUCTIBLE);
}

export class Policy {
  private remainingCap: number;

  constructor(private readonly items: readonly Item[]) {
    const insuranceSum = items.reduce((sum, { type }) => sum + CATALOGUE[type].insuranceValue, 0);
    this.remainingCap = CAP_FACTOR * insuranceSum;
  }

  claim(damages: Damage[]): ClaimResult {
    const damagedItems = this.matchItems(damages);
    const total = damages.reduce(
      (sum, { amount }, index) => sum + reimbursement(damagedItems[index], amount),
      0,
    );
    const payout = Math.floor(Math.min(total, this.remainingCap));
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }

  /**
   * Finds the insured item for each damage. A damage names only an item type, so
   * the n-th damage of a type is matched to the n-th insured item of that type.
   */
  private matchItems(damages: Damage[]): Item[] {
    const undamaged = [...this.items];
    return damages.map(({ itemType, amount }) => {
      if (amount < 0) {
        throw new InvalidInputError(`negative damage amount: ${amount}`);
      }
      const index = undamaged.findIndex(({ type }) => type === itemType);
      if (index < 0) {
        throw new InvalidInputError(
          `damage to "${itemType}" is not covered: unknown type, or more damages than insured items`,
        );
      }
      return undamaged.splice(index, 1)[0];
    });
  }
}
