import { describe, expect, it } from 'vitest';
import { divideRoundingDown, divideRoundingUp, multiplyExact, sumExact } from './money';
import { InputError } from './types';

describe('exact arithmetic', () => {
  it('multiplies and adds integers', () => {
    expect(multiplyExact(25, 150, 130)).toBe(487_500);
    expect(sumExact([1, 2, 3])).toBe(6);
    expect(sumExact([])).toBe(0);
  });

  it('refuses results that cannot be represented exactly', () => {
    expect(() => multiplyExact(Number.MAX_SAFE_INTEGER, 2)).toThrow(InputError);
    expect(() => sumExact([Number.MAX_SAFE_INTEGER, 1])).toThrow(InputError);
  });
});

describe('rounding to whole G', () => {
  it('rounds fractions down', () => {
    expect(divideRoundingDown(5050, 100)).toBe(50);
    expect(divideRoundingDown(5099, 100)).toBe(50);
  });

  it('rounds fractions up', () => {
    expect(divideRoundingUp(5001, 100)).toBe(51);
    expect(divideRoundingUp(5050, 100)).toBe(51);
  });

  it('leaves whole amounts untouched', () => {
    expect(divideRoundingDown(5000, 100)).toBe(50);
    expect(divideRoundingUp(5000, 100)).toBe(50);
    expect(divideRoundingUp(0, 100)).toBe(0);
  });
});
