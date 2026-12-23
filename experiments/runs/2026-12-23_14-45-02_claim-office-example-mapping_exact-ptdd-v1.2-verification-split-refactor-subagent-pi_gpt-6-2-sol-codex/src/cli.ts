import { readFileSync } from "node:fs";
import { runScenario } from "./scenario.js";

try {
  const scenario = JSON.parse(readFileSync(0, "utf8"));
  console.log(JSON.stringify({ results: runScenario(scenario.steps, scenario.customer.yearsWithMHPCO) }));
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
