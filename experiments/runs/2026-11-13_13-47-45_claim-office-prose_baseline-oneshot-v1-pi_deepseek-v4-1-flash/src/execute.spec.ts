import { describe, expect, it } from "vitest";
import { execute } from "./execute.js";

const scenario = (customer: number, steps: unknown[]) =>
  JSON.stringify({ customer: { yearsWithMHPCO: customer }, steps });

describe("execute", () => {
  it("returns one result per step in order", () => {
    const output = execute(
      scenario(5, [
        { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] },
        },
      ]),
    );
    expect(JSON.parse(output)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });

  it("quotes a lone sword for a newcomer", () => {
    const output = execute(
      scenario(0, [{ op: "quote", items: [{ type: "sword", material: "steel", enchantment: 3 }] }]),
    );
    expect(JSON.parse(output)).toEqual({ results: [{ premium: 115 }] });
  });

  it("charges only the fee for an empty item list", () => {
    expect(JSON.parse(execute(scenario(0, [{ op: "quote", items: [] }])))).toEqual({
      results: [{ premium: 5 }],
    });
  });

  it("rejects an unknown item type", () => {
    expect(() => execute(scenario(0, [{ op: "quote", items: [{ type: "broomstick" }] }]))).toThrow();
  });

  it("rejects a damage entry not covered by the policy", () => {
    const steps = [
      { op: "quote", items: [{ type: "sword" }] },
      {
        op: "claim",
        policy: 0,
        incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] },
      },
    ];
    expect(() => execute(scenario(0, steps))).toThrow();
  });

  it("rejects a negative damage amount", () => {
    const steps = [
      { op: "quote", items: [{ type: "sword" }] },
      {
        op: "claim",
        policy: 0,
        incident: { cause: "fire", damages: [{ itemType: "sword", amount: -200 }] },
      },
    ];
    expect(() => execute(scenario(0, steps))).toThrow();
  });

  it("rejects input without a steps array", () => {
    expect(() => execute(JSON.stringify({ customer: { yearsWithMHPCO: 0 } }))).toThrow();
  });
});
