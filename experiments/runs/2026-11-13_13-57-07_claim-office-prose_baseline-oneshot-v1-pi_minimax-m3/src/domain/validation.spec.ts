import { describe, expect, it } from "vitest";
import { validateScenario } from "./validation.js";

describe("validateScenario", () => {
  it("accepts a minimal scenario", () => {
    const scenario = validateScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [{ op: "quote", items: [{ type: "sword" }] }],
    });
    expect(scenario.steps).toHaveLength(1);
  });

  it("rejects a missing customer", () => {
    expect(() => validateScenario({ steps: [] })).toThrow(/yearsWithMHPCO/);
  });

  it("rejects missing steps", () => {
    expect(() => validateScenario({ customer: { yearsWithMHPCO: 1 } })).toThrow(/steps/);
  });

  it("rejects an unknown operation", () => {
    expect(() =>
      validateScenario({ customer: { yearsWithMHPCO: 1 }, steps: [{ op: "shrug" }] }),
    ).toThrow(/operation/);
  });

  it("rejects a quote step without items", () => {
    expect(() =>
      validateScenario({ customer: { yearsWithMHPCO: 1 }, steps: [{ op: "quote" }] }),
    ).toThrow(/items/);
  });

  it("rejects a claim step without an incident", () => {
    expect(() =>
      validateScenario({ customer: { yearsWithMHPCO: 1 }, steps: [{ op: "claim", policy: 0 }] }),
    ).toThrow(/incident/);
  });

  it("rejects a damage without an amount", () => {
    expect(() =>
      validateScenario({
        customer: { yearsWithMHPCO: 1 },
        steps: [{ op: "claim", policy: 0, incident: { cause: "fire", damages: [{ itemType: "sword" }] } }],
      }),
    ).toThrow(/amount/);
  });
});
