export interface Fraction {
  numerator: number;
  denominator: number;
}

export const whole = (value: number): Fraction => ({ numerator: value, denominator: 1 });

export const multiply = (value: Fraction, factor: Fraction): Fraction => ({
  numerator: value.numerator * factor.numerator,
  denominator: value.denominator * factor.denominator,
});

export const add = (left: Fraction, right: Fraction): Fraction => ({
  numerator: left.numerator * right.denominator + right.numerator * left.denominator,
  denominator: left.denominator * right.denominator,
});

export const ceilToWhole = (value: Fraction): number =>
  Math.ceil(value.numerator / value.denominator);

export const floorToWhole = (value: Fraction): number =>
  Math.floor(value.numerator / value.denominator);
