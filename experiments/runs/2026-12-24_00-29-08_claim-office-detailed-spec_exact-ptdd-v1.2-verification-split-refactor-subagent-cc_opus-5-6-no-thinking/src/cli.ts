#!/usr/bin/env tsx
import { readFileSync } from "node:fs";
import { processScenario } from "./claim-office.js";
import type { Scenario } from "./claim-office.js";

const STDIN = 0;

try {
  process.stdout.write(answerScenarioDocument(readFileSync(STDIN, "utf8")));
} catch (error) {
  const description = error instanceof Error ? error.message : String(error);
  process.stderr.write(`claim-office: ${description}\n`);
  process.exitCode = 1;
}

function answerScenarioDocument(scenarioDocument: string): string {
  const scenario: Scenario = JSON.parse(scenarioDocument);
  return `${JSON.stringify({ results: processScenario(scenario) })}\n`;
}
