import { describe, expect, it } from 'vitest';
import { insuranceSum, isComponent, priceOf, type Item } from './items';

const item = (type: string): Item => ({ type, material: 'steel', enchantment: 0, cursed: false });

describe('price list', () => {
  it.each([
    ['sword', 1000, 100],
    ['amulet', 600, 60],
    ['staff', 800, 80],
    ['potion', 400, 40],
    ['rune', 250, 25],
    ['moonstone', 250, 25],
  ])('insures a %s at %i G for a base premium of %i G', (type, insuranceValue, basePremium) => {
    expect(priceOf(item(type))).toEqual({ insuranceValue, basePremium });
  });

  it('treats everything but the main items as a component', () => {
    expect(isComponent(item('rune'))).toBe(true);
    expect(isComponent(item('moonstone'))).toBe(true);
    expect(isComponent(item('phoenix feather'))).toBe(true);
    expect(isComponent(item('sword'))).toBe(false);
    expect(isComponent(item('toString'))).toBe(true);
  });

  it('sums the insurance values of all items to the insurance sum', () => {
    expect(insuranceSum([])).toBe(0);
    expect(insuranceSum([item('sword'), item('amulet'), item('rune'), item('rune')])).toBe(2100);
  });
});
