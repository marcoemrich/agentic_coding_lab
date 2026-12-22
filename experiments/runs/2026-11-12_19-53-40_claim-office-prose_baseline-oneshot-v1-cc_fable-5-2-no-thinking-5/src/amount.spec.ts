import { describe, expect, it } from 'vitest';
import { Amount } from './amount';

describe('Amount', () => {
  it('keeps whole amounts unchanged when rounding', () => {
    expect(Amount.of(42).roundUp()).toBe(42);
    expect(Amount.of(42).roundDown()).toBe(42);
    expect(Amount.ZERO.roundUp()).toBe(0);
    expect(Amount.ZERO.roundDown()).toBe(0);
  });

  it('takes percentages exactly, without floating point drift', () => {
    // 100 * 1.1 is 110.00000000000001 in floating point and would round up to 111
    expect(Amount.of(100).percent(110).roundUp()).toBe(110);
    expect(Amount.of(100).percent(110).roundDown()).toBe(110);
  });

  it('rounds fractions up or down as requested', () => {
    const twelveAndAHalf = Amount.of(25).percent(50);
    expect(twelveAndAHalf.roundUp()).toBe(13);
    expect(twelveAndAHalf.roundDown()).toBe(12);
  });

  it('rounds negative fractions towards the requested infinity', () => {
    const minusTwelveAndAHalf = Amount.ZERO.minus(Amount.of(25).percent(50));
    expect(minusTwelveAndAHalf.roundUp()).toBe(-12);
    expect(minusTwelveAndAHalf.roundDown()).toBe(-13);
  });

  it('adds and subtracts fractions exactly', () => {
    const third = Amount.of(1).dividedBy(3);
    expect(third.plus(third).plus(third).compareTo(Amount.of(1))).toBe(0);
    expect(Amount.of(1).minus(third).minus(third).compareTo(third)).toBe(0);
  });

  it('divides by whole numbers', () => {
    expect(Amount.of(60).dividedBy(3).compareTo(Amount.of(20))).toBe(0);
  });

  it('compares amounts', () => {
    expect(Amount.of(1).compareTo(Amount.of(2))).toBe(-1);
    expect(Amount.of(2).compareTo(Amount.of(1))).toBe(1);
    expect(Amount.of(50).percent(50).compareTo(Amount.of(25))).toBe(0);
  });

  it('knows whether it is negative', () => {
    expect(Amount.of(-1).isNegative()).toBe(true);
    expect(Amount.ZERO.isNegative()).toBe(false);
    expect(Amount.of(1).isNegative()).toBe(false);
  });
});
