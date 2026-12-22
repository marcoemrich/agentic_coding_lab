// Exact rational arithmetic for money amounts.
//
// Premiums and payouts are only rounded once, at the very end, so intermediate
// percentages must not pick up floating point errors (100 * 1.1 is
// 110.00000000000001 in floating point, which would round up to 111 G).

export interface Fraction {
  readonly numerator: number;
  readonly denominator: number;
}

const PERCENT_BASE = 100;

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

export function fraction(numerator: number, denominator = 1): Fraction {
  if (denominator === 0) {
    throw new RangeError('Fraction denominator must not be zero');
  }
  const divisor = gcd(numerator, denominator) * Math.sign(denominator);
  return { numerator: numerator / divisor, denominator: denominator / divisor };
}

export const ZERO = fraction(0);
export const ONE = fraction(1);

export function percent(value: number): Fraction {
  return fraction(value, PERCENT_BASE);
}

export function add(a: Fraction, b: Fraction): Fraction {
  return fraction(
    a.numerator * b.denominator + b.numerator * a.denominator,
    a.denominator * b.denominator,
  );
}

export function subtract(a: Fraction, b: Fraction): Fraction {
  return add(a, fraction(-b.numerator, b.denominator));
}

export function multiply(a: Fraction, b: Fraction): Fraction {
  return fraction(a.numerator * b.numerator, a.denominator * b.denominator);
}

export function sum(values: Fraction[]): Fraction {
  return values.reduce(add, ZERO);
}

export function compare(a: Fraction, b: Fraction): number {
  return a.numerator * b.denominator - b.numerator * a.denominator;
}

export function min(a: Fraction, b: Fraction): Fraction {
  return compare(a, b) <= 0 ? a : b;
}

export function max(a: Fraction, b: Fraction): Fraction {
  return compare(a, b) >= 0 ? a : b;
}

export function floor(value: Fraction): number {
  const { numerator, denominator } = value;
  const remainder = ((numerator % denominator) + denominator) % denominator;
  return (numerator - remainder) / denominator;
}

export function ceil(value: Fraction): number {
  return -floor(fraction(-value.numerator, value.denominator));
}
