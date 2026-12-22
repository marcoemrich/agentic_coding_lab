import { describe, expect, it } from "vitest";
import { quote } from "./pricing.js";

const NO_YEARS = { yearsWithMHPCO: 0, contractNumber: 1 };

describe("quote", () => {
  it("charges the base premium plus fee for a plain first contract", () => {
    const result = quote([{ type: "sword", material: "steel", enchantment: 3 }], NO_YEARS);
    expect(result.premium).toBe(115);
    expect(result.insuranceSum).toBe(1000);
  });

  it("uses the price list for all main items", () => {
    expect(quote([{ type: "sword" }], NO_YEARS).premium).toBe(115);
    expect(quote([{ type: "amulet" }], NO_YEARS).premium).toBe(71);
    expect(quote([{ type: "staff" }], NO_YEARS).premium).toBe(93);
    expect(quote([{ type: "potion" }], NO_YEARS).premium).toBe(49);
  });

  it("adds a 50 % surcharge for cursed items", () => {
    expect(quote([{ type: "sword", cursed: true }], NO_YEARS).premium).toBe(170);
  });

  it("adds a 30 % surcharge for highly enchanted items", () => {
    expect(quote([{ type: "sword", enchantment: 5 }], NO_YEARS).premium).toBe(148);
    expect(quote([{ type: "sword", enchantment: 4 }], NO_YEARS).premium).toBe(115);
  });

  it("adds both surcharges for cursed and highly enchanted items", () => {
    expect(quote([{ type: "sword", cursed: true, enchantment: 9 }], NO_YEARS).premium).toBe(203);
  });

  it("gives long standing customers a 20 % loyalty discount", () => {
    expect(quote([{ type: "amulet" }], { yearsWithMHPCO: 5, contractNumber: 1 }).premium).toBe(59);
    expect(quote([{ type: "amulet" }], { yearsWithMHPCO: 1, contractNumber: 1 }).premium).toBe(71);
  });

  it("discounts every contract after the first one", () => {
    expect(quote([{ type: "amulet" }], { yearsWithMHPCO: 0, contractNumber: 2 }).premium).toBe(56);
    expect(quote([{ type: "amulet" }], { yearsWithMHPCO: 0, contractNumber: 5 }).premium).toBe(56);
  });

  it("combines loyalty discount and repeat contract discount", () => {
    expect(quote([{ type: "amulet" }], { yearsWithMHPCO: 5, contractNumber: 2 }).premium).toBe(44);
  });

  it("prices components individually", () => {
    expect(quote([{ type: "rune" }], NO_YEARS).premium).toBe(33);
    expect(quote([{ type: "moonstone" }], NO_YEARS).premium).toBe(33);
    expect(quote([{ type: "rune" }, { type: "moonstone" }], NO_YEARS).premium).toBe(60);
  });

  it("offers a building block price for three alike components", () => {
    expect(quote([{ type: "rune" }, { type: "rune" }, { type: "rune" }], NO_YEARS).premium).toBe(71);
    expect(quote([{ type: "rune" }, { type: "moonstone" }, { type: "rune" }], NO_YEARS).premium).toBe(88);
  });

  it("rounds the premium up in the office's favour", () => {
    expect(quote([{ type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }], NO_YEARS).premium).toBe(99);
  });

  it("sums the insurance values of all items", () => {
    const result = quote([{ type: "sword" }, { type: "rune" }, { type: "rune" }, { type: "rune" }], NO_YEARS);
    expect(result.insuranceSum).toBe(1750);
  });
});
