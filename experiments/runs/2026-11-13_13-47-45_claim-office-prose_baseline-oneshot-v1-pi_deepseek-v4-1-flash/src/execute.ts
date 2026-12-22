import { Scenario } from "./types.js";
import { runScenario } from "./office.js";

/**
 * Parses a scenario document, processes its steps and returns the serialised
 * result document. Throws on malformed input so the caller can report the
 * failure on stderr and exit non-zero.
 */
export const execute = (input: string): string => {
  const scenario = JSON.parse(input) as Scenario;
  if (!scenario || typeof scenario !== "object" || !Array.isArray(scenario.steps)) {
    throw new Error("input must be an object with a steps array");
  }
  return JSON.stringify(runScenario(scenario));
};
