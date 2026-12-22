const PERCENT = 100;
const ZERO = BigInt(0);
const ONE = BigInt(1);

function greatestCommonDivisor(a: bigint, b: bigint): bigint {
  let [x, y] = [a < ZERO ? -a : a, b];
  while (y !== ZERO) {
    [x, y] = [y, x % y];
  }
  return x;
}

/**
 * An exact amount of G. Percentages are applied as fractions, so no
 * floating point error can tip a rounding in the wrong direction; rounding
 * to whole G happens explicitly via roundUp / roundDown.
 */
export class Amount {
  private constructor(
    private readonly numerator: bigint,
    private readonly denominator: bigint,
  ) {}

  static of(numerator: number, denominator = 1): Amount {
    return Amount.normalized(BigInt(numerator), BigInt(denominator));
  }

  private static normalized(numerator: bigint, denominator: bigint): Amount {
    if (denominator <= ZERO) {
      throw new RangeError('The denominator of an amount must be positive');
    }
    const divisor = greatestCommonDivisor(numerator, denominator);
    return new Amount(numerator / divisor, denominator / divisor);
  }

  plus(other: Amount): Amount {
    return Amount.normalized(
      this.numerator * other.denominator + other.numerator * this.denominator,
      this.denominator * other.denominator,
    );
  }

  minus(other: Amount): Amount {
    return this.plus(other.times(-1));
  }

  times(numerator: number, denominator = 1): Amount {
    return Amount.normalized(this.numerator * BigInt(numerator), this.denominator * BigInt(denominator));
  }

  percent(percentage: number): Amount {
    return this.times(percentage, PERCENT);
  }

  increasedByPercent(percentage: number): Amount {
    return this.percent(PERCENT + percentage);
  }

  reducedByPercent(percentage: number): Amount {
    return this.percent(PERCENT - percentage);
  }

  roundDown(): number {
    const truncated = this.numerator / this.denominator;
    const hasFraction = this.numerator % this.denominator !== ZERO;
    return Number(hasFraction && this.numerator < ZERO ? truncated - ONE : truncated);
  }

  roundUp(): number {
    const truncated = this.numerator / this.denominator;
    const hasFraction = this.numerator % this.denominator !== ZERO;
    return Number(hasFraction && this.numerator > ZERO ? truncated + ONE : truncated);
  }
}
