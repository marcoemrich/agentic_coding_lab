import { describe, expect, it } from 'vitest';
import {
  ONE,
  ZERO,
  add,
  ceil,
  compare,
  floor,
  fraction,
  max,
  min,
  multiply,
  percent,
  subtract,
  sum,
} from './fraction';

describe('fraction', () => {
  it('normalizes sign and reduces to lowest terms', () => {
    expect(fraction(2, 4)).toEqual({ numerator: 1, denominator: 2 });
    expect(fraction(3, -6)).toEqual({ numerator: -1, denominator: 2 });
  });

  it('rejects a zero denominator', () => {
    expect(() => fraction(1, 0)).toThrow(RangeError);
  });

  it('adds and subtracts exactly', () => {
    expect(add(fraction(1, 3), fraction(1, 6))).toEqual(fraction(1, 2));
    expect(subtract(fraction(1, 2), fraction(1, 3))).toEqual(fraction(1, 6));
    expect(add(ONE, percent(10))).toEqual(fraction(11, 10));
  });

  it('multiplies and sums exactly', () => {
    expect(multiply(fraction(100), fraction(11, 10))).toEqual(fraction(110));
    expect(sum([fraction(1, 2), fraction(1, 3), fraction(1, 6)])).toEqual(ONE);
    expect(sum([])).toEqual(ZERO);
  });

  it('compares, min and max', () => {
    expect(compare(fraction(1, 3), fraction(1, 2))).toBeLessThan(0);
    expect(min(fraction(1, 3), fraction(1, 2))).toEqual(fraction(1, 3));
    expect(max(fraction(1, 3), fraction(1, 2))).toEqual(fraction(1, 2));
  });

  it('floors and ceils towards the MHPCO', () => {
    expect(floor(fraction(7, 2))).toBe(3);
    expect(ceil(fraction(7, 2))).toBe(4);
    expect(floor(fraction(-7, 2))).toBe(-4);
    expect(ceil(fraction(-7, 2))).toBe(-3);
    expect(ceil(fraction(110))).toBe(110);
  });
});
