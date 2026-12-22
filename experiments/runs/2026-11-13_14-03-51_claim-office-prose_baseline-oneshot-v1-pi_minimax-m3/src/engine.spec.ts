import { describe, expect, it } from "vitest";
import { runScenario } from "./engine.js";
import { verificationScenarios } from "./fixtures/verification-scenarios.js";

describe("scenario engine", () => {
  it.each(verificationScenarios.map((scenario) => [scenario.name, scenario] as const))(
    "runs the scenario: %s",
    (_name, scenario) => {
      expect(runScenario(scenario.input)).toEqual(scenario.expected);
    },
  );

  it("keeps the results in the order of the steps", () => {
    const output = runScenario({
      customer: { yearsWithMHPCO: 0 },
      steps: [
        { op: "quote", items: [{ type: "sword" }] },
        { op: "claim", policy: 0, incident: { cause: "fall", damages: [{ itemType: "sword", amount: 200 }] } },
        { op: "quote", items: [{ type: "amulet" }] },
      ],
    });
    expect(output.results).toHaveLength(3);
    expect(output.results[0]).toEqual({ premium: 115 });
    expect(output.results[1]).toEqual({ payout: 100, remainingCap: 1900 });
    expect(output.results[2]).toEqual({ premium: 62 });
  });

  it("rejects a claim without a policy", () => {
    expect(() =>
      runScenario({
        customer: { yearsWithMHPCO: 0 },
        steps: [{ op: "claim", policy: 0, incident: { cause: "fall", damages: [] } }],
      }),
    ).toThrow(/no policy/);
  });
});
