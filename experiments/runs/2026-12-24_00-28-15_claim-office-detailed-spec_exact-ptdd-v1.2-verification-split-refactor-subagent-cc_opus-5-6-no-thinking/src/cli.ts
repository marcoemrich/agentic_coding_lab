#!/usr/bin/env tsx
import { readFileSync } from "node:fs";
import { runScenario } from "./claim-office";
import type { Scenario } from "./scenario";

const STDIN = 0;

try {
  process.stdout.write(`${resultsDocumentFor(readFileSync(STDIN, "utf8"))}\n`);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}

function resultsDocumentFor(scenarioDocument: string): string {
  const scenario: Scenario = JSON.parse(scenarioDocument);
  return JSON.stringify({ results: runScenario(scenario) });
}
