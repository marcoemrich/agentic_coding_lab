import { CATALOG } from "./catalog";
import { InvalidInputError, type Damage, type Item } from "./scenario";

const CAP_FACTOR = 2;
const DEDUCTIBLE = 100;
const HALF = 0.5;
const HALF_REIMBURSED_FROM_LEVEL = 8;

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

// Dragon material needs no case of its own: it is reimbursed in full like any
// other item, and the 50 % clause takes precedence over it.
const reimbursementRate = ({ enchantment }: Item): number =>
  enchantment !== undefined && enchantment >= HALF_REIMBURSED_FROM_LEVEL ? HALF : 1;

const reimburse = (item: Item, amount: number): number =>
  Math.max(0, amount * reimbursementRate(item) - DEDUCTIBLE);

export class Policy {
  private readonly items: readonly Item[];
  private remainingCap: number;

  constructor(items: readonly Item[]) {
    this.items = items;
    this.remainingCap =
      CAP_FACTOR * items.reduce((total, { type }) => total + CATALOG[type].insuranceValue, 0);
  }

  claim(damages: readonly Damage[]): ClaimResult {
    const damagedItems = this.matchItems(damages);
    const total = damages.reduce(
      (subtotal, { amount }, i) => subtotal + reimburse(damagedItems[i], amount),
      0,
    );
    const payout = Math.min(Math.floor(total), this.remainingCap);
    this.remainingCap -= payout;
    return { payout, remainingCap: this.remainingCap };
  }

  /** The n-th damage of a type concerns the n-th insured item of that type. */
  private matchItems(damages: readonly Damage[]): Item[] {
    const available = [...this.items];
    return damages.map(({ itemType }) => {
      const index = available.findIndex((item) => item.type === itemType);
      if (index < 0) {
        throw new InvalidInputError(`claim has more ${itemType} damages than the policy covers`);
      }
      return available.splice(index, 1)[0];
    });
  }
}
