import { readFileSync } from "node:fs";
import { processScenario } from "./claim-office.js";
import type { Scenario } from "./scenario.js";

const STDIN = 0;
const FAILURE_STATUS = 1;

try {
  const answer = answerScenarioDocument(readFileSync(STDIN, "utf8"));
  process.stdout.write(`${answer}\n`);
} catch (error) {
  reportFailure(error);
}

function answerScenarioDocument(scenarioDocument: string): string {
  const scenario = JSON.parse(scenarioDocument) as Scenario;
  return JSON.stringify(processScenario(scenario));
}

function reportFailure(error: unknown): void {
  const description = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${description}\n`);
  process.exitCode = FAILURE_STATUS;
}
