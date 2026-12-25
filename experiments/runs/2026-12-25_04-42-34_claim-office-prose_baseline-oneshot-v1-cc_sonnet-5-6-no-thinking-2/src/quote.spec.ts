import { quotePremium } from "./quote";

const newcomer = { yearsWithMHPCO: 0 };
const loyal = { yearsWithMHPCO: 2 };
const runes = (n: number) => Array.from({ length: n }, () => ({ type: "rune" }));

describe("quotePremium", () => {
  it.each([
    ["sword", 115],
    ["amulet", 71],
    ["staff", 93],
    ["potion", 49],
    ["rune", 33], // 27.5 + 5, rounded up
    ["moonstone", 33],
  ])("prices a first %s", (type, premium) => {
    expect(quotePremium([{ type }], newcomer, 0)).toBe(premium);
  });

  it("applies cursed and enchantment surcharges per item", () => {
    const sword = { type: "sword", cursed: true, enchantment: 5 };
    expect(quotePremium([sword, { type: "amulet" }], newcomer, 0)).toBe(269);
  });

  it("applies loyalty and follow-up discounts", () => {
    expect(quotePremium([{ type: "sword" }], loyal, 0)).toBe(95);
    expect(quotePremium([{ type: "sword" }], loyal, 1)).toBe(70);
  });

  it.each([
    [2, 60],
    [3, 71],
    [4, 99],
    [6, 137],
  ])("prices %i alike components", (count, premium) => {
    expect(quotePremium(runes(count), newcomer, 0)).toBe(premium);
  });

  it("does not form a block from unlike components", () => {
    const items = [...runes(2), { type: "moonstone" }];
    expect(quotePremium(items, newcomer, 0)).toBe(88);
  });

  it("rejects unknown item types", () => {
    expect(() => quotePremium([{ type: "broom" }], newcomer, 0)).toThrow("Unknown item type");
  });
});
