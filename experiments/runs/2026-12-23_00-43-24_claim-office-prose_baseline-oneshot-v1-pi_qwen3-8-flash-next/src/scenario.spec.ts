import { describe, expect, it } from "vitest";
import { processScenario } from "./scenario";
import type { Scenario } from "./types";

describe("scenario processing", () => {
  it("processes a quote-only scenario", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [
            {
              type: "sword",
              material: "steel",
              enchantment: 3,
              cursed: false,
            },
          ],
        },
      ],
    };
    // sword: 100, first contract +10 % => 110, fee => 115
    expect(processScenario(scenario)).toEqual({ results: [{ premium: 115 }] });
  });

  it("processes a quote followed by two claims", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: "quote",
          items: [
            {
              type: "amulet",
              material: "silver",
              enchantment: 2,
              cursed: false,
            },
          ],
        },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "fire",
            damages: [{ itemType: "amulet", amount: 200 }],
          },
        },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "spell mishap",
            damages: [{ itemType: "amulet", amount: 250 }],
          },
        },
      ],
    };
    // amulet, loyal: 60 * 0.8 = 48, * 1.1 = 52.8 -> 53, fee => 58;
    // cap 1200; claims pay 100 and 150 after the deductible
    expect(processScenario(scenario)).toEqual({
      results: [
        { premium: 58 },
        { payout: 100, remainingCap: 1100 },
        { payout: 150, remainingCap: 950 },
      ],
    });
  });

  it("prices every quote step as its own contract", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "potion" }] },
        { op: "quote", items: [{ type: "potion" }] },
        { op: "quote", items: [{ type: "potion" }] },
      ],
    };
    // first: 40 * 1.1 = 44 + 5 => 49; renewals: 40 * 0.85 = 34 + 5 => 39
    expect(processScenario(scenario)).toEqual({
      results: [{ premium: 49 }, { premium: 39 }, { premium: 39 }],
    });
  });

  it("keeps the payout cap of every policy separate", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "potion" }] },
        { op: "quote", items: [{ type: "potion" }] },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "fire",
            damages: [{ itemType: "potion", amount: 500 }],
          },
        },
        {
          op: "claim",
          policy: 1,
          incident: {
            cause: "thief",
            damages: [{ itemType: "potion", amount: 500 }],
          },
        },
      ],
    };
    // each potion policy has a cap of 800; 500 - 100 = 400 per claim
    expect(processScenario(scenario)).toEqual({
      results: [
        { premium: 49 },
        { premium: 39 },
        { payout: 400, remainingCap: 400 },
        { payout: 400, remainingCap: 400 },
      ],
    });
  });

  it("applies claim rules of the quoted item to the incident", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [{ type: "staff", material: "dragonbone", enchantment: 8 }],
        },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "duel",
            damages: [{ itemType: "staff", amount: 300 }],
          },
        },
      ],
    };
    // staff, enchantment 8: 80 * 1.3 = 104, first contract: 114.4 -> 115,
    // fee => 120; dragon material fully reimbursed: 300 - 100 => 200;
    // cap 1600
    expect(processScenario(scenario)).toEqual({
      results: [
        { premium: 120 },
        { payout: 200, remainingCap: 1400 },
      ],
    });
  });

  it("returns an empty result list for a scenario without steps", () => {
    const scenario: Scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [],
    };
    expect(processScenario(scenario)).toEqual({ results: [] });
  });

  it("rejects a claim without a preceding policy", () => {
    const scenario = {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fire", damages: [] },
        },
      ],
    } as unknown as Scenario;
    expect(() => processScenario(scenario)).toThrow(/unknown policy/i);
  });
});