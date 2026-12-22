import { describe, expect, it } from 'vitest';
import { Amount } from './amount';

describe('Amount', () => {
  it('keeps whole amounts unchanged when rounding', () => {
    expect(Amount.of(42).roundUp()).toBe(42);
    expect(Amount.of(42).roundDown()).toBe(42);
  });

  it('rounds fractions up or down to whole G', () => {
    const amount = Amount.of(5, 2);

    expect(amount.roundUp()).toBe(3);
    expect(amount.roundDown()).toBe(2);
  });

  it('rounds negative fractions towards the requested direction', () => {
    const amount = Amount.of(-5, 2);

    expect(amount.roundUp()).toBe(-2);
    expect(amount.roundDown()).toBe(-3);
  });

  it('adds and subtracts amounts with different denominators', () => {
    expect(Amount.of(1, 2).plus(Amount.of(1, 3)).times(6).roundDown()).toBe(5);
    expect(Amount.of(1, 2).minus(Amount.of(1, 3)).times(6).roundUp()).toBe(1);
  });

  it('applies percentages exactly, without floating point drift', () => {
    // 100 * 1.1 is 110.00000000000001 in floating point, which would round up to 111.
    expect(Amount.of(100).increasedByPercent(10).roundUp()).toBe(110);
    expect(Amount.of(100).reducedByPercent(15).roundUp()).toBe(85);
    expect(Amount.of(301).percent(50).roundDown()).toBe(150);
  });

  it('rejects a non-positive denominator', () => {
    expect(() => Amount.of(1, 0)).toThrow(RangeError);
  });
});
