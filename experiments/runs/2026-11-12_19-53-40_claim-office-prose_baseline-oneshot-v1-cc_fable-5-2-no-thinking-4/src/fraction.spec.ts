import { describe, expect, it } from 'vitest';
import { add, ceil, compare, floor, fraction, max, min, multiply, percent, subtract, sum } from './fraction';

describe('fraction', () => {
  it('normalizes to lowest terms with a positive denominator', () => {
    expect(fraction(50, 100)).toEqual({ numerator: 1, denominator: 2 });
    expect(fraction(1, -2)).toEqual({ numerator: -1, denominator: 2 });
    expect(fraction(0, 7)).toEqual({ numerator: 0, denominator: 1 });
  });

  it('rejects a zero denominator', () => {
    expect(() => fraction(1, 0)).toThrow(RangeError);
  });

  it('adds, subtracts and multiplies exactly', () => {
    expect(add(fraction(1, 2), fraction(1, 3))).toEqual(fraction(5, 6));
    expect(subtract(fraction(1, 2), fraction(1, 3))).toEqual(fraction(1, 6));
    expect(multiply(fraction(2, 3), fraction(3, 4))).toEqual(fraction(1, 2));
    expect(sum([percent(10), percent(20), percent(70)])).toEqual(fraction(1));
    expect(sum([])).toEqual(fraction(0));
  });

  it('compares fractions', () => {
    expect(compare(fraction(1, 3), fraction(1, 2))).toBeLessThan(0);
    expect(compare(fraction(2, 4), fraction(1, 2))).toBe(0);
    expect(min(fraction(1, 3), fraction(1, 2))).toEqual(fraction(1, 3));
    expect(max(fraction(1, 3), fraction(1, 2))).toEqual(fraction(1, 2));
  });

  it('rounds down and up to whole numbers', () => {
    expect(floor(fraction(7, 2))).toBe(3);
    expect(ceil(fraction(7, 2))).toBe(4);
    expect(floor(fraction(-7, 2))).toBe(-4);
    expect(ceil(fraction(-7, 2))).toBe(-3);
    expect(floor(fraction(6, 2))).toBe(3);
    expect(ceil(fraction(6, 2))).toBe(3);
  });

  it('does not suffer from floating point drift', () => {
    // 100 * 1.1 === 110.00000000000001 with floats
    expect(ceil(multiply(fraction(100), add(fraction(1), percent(10))))).toBe(110);
  });
});
