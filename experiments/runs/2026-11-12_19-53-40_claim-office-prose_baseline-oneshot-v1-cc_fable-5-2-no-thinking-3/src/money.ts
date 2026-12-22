import { InputError } from './types';

/**
 * Amounts are kept as exact integer fractions (numerator over a power of 100)
 * until the final rounding, so percentages never pick up floating point drift
 * that could tip a rounding to the wrong side.
 */
export const PERCENT = 100;

/** Multiplies integers, refusing results too large to be represented exactly. */
export function multiplyExact(...factors: number[]): number {
  const product = factors.reduce((result, factor) => result * factor, 1);
  if (!Number.isSafeInteger(product)) {
    throw new InputError('amounts are too large to be calculated exactly');
  }
  return product;
}

/** Adds integers, refusing results too large to be represented exactly. */
export function sumExact(amounts: readonly number[]): number {
  const sum = amounts.reduce((result, amount) => result + amount, 0);
  if (!Number.isSafeInteger(sum)) {
    throw new InputError('amounts are too large to be calculated exactly');
  }
  return sum;
}

/** Whole G for a non-negative fraction, rounded down. */
export function divideRoundingDown(numerator: number, denominator: number): number {
  return (numerator - (numerator % denominator)) / denominator;
}

/** Whole G for a non-negative fraction, rounded up. */
export function divideRoundingUp(numerator: number, denominator: number): number {
  const whole = divideRoundingDown(numerator, denominator);
  return numerator % denominator === 0 ? whole : whole + 1;
}
