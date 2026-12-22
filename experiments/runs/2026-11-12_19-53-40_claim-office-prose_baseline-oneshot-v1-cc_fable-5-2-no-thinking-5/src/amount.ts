const ZERO = 0n;
const ONE = 1n;
const PERCENT_BASE = 100n;

function greatestCommonDivisor(a: bigint, b: bigint): bigint {
  let [x, y] = [a < ZERO ? -a : a, b];
  while (y !== ZERO) {
    [x, y] = [y, x % y];
  }
  return x;
}

/**
 * An exact amount of G, kept as a fraction so that chained percentages never
 * suffer floating point drift. Rounding to whole G happens explicitly, and
 * only at the very end of a calculation.
 */
export class Amount {
  private constructor(
    private readonly numerator: bigint,
    private readonly denominator: bigint,
  ) {}

  static readonly ZERO = Amount.of(0);

  static of(wholeG: number): Amount {
    return new Amount(BigInt(wholeG), ONE);
  }

  private static reduced(numerator: bigint, denominator: bigint): Amount {
    const divisor = greatestCommonDivisor(numerator, denominator);
    return new Amount(numerator / divisor, denominator / divisor);
  }

  plus(other: Amount): Amount {
    return Amount.reduced(
      this.numerator * other.denominator + other.numerator * this.denominator,
      this.denominator * other.denominator,
    );
  }

  minus(other: Amount): Amount {
    return this.plus(new Amount(-other.numerator, other.denominator));
  }

  /** `percentage` percent of this amount, e.g. `percent(150)` adds a 50 % surcharge. */
  percent(percentage: number): Amount {
    return Amount.reduced(this.numerator * BigInt(percentage), this.denominator * PERCENT_BASE);
  }

  dividedBy(wholeDivisor: number): Amount {
    return Amount.reduced(this.numerator, this.denominator * BigInt(wholeDivisor));
  }

  compareTo(other: Amount): number {
    const difference = this.numerator * other.denominator - other.numerator * this.denominator;
    if (difference === ZERO) return 0;
    return difference < ZERO ? -1 : 1;
  }

  isNegative(): boolean {
    return this.numerator < ZERO;
  }

  /** Rounds to whole G towards positive infinity. */
  roundUp(): number {
    const truncated = this.numerator / this.denominator;
    return Number(this.hasFraction() && !this.isNegative() ? truncated + ONE : truncated);
  }

  /** Rounds to whole G towards negative infinity. */
  roundDown(): number {
    const truncated = this.numerator / this.denominator;
    return Number(this.hasFraction() && this.isNegative() ? truncated - ONE : truncated);
  }

  private hasFraction(): boolean {
    return this.numerator % this.denominator !== ZERO;
  }
}
