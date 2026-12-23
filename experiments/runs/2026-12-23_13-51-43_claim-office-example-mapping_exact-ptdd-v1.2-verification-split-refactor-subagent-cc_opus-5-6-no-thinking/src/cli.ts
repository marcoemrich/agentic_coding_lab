#!/usr/bin/env tsx
import { readFileSync } from "node:fs";
import { processScenario, type Scenario, type ScenarioResults } from "./claim-office.js";

const STDIN = 0;

try {
  writeResults(processScenario(readScenario()));
} catch (error) {
  reportRejection(error);
}

function readScenario(): Scenario {
  return JSON.parse(readFileSync(STDIN, "utf8")) as Scenario;
}

function writeResults(results: ScenarioResults): void {
  process.stdout.write(`${JSON.stringify(results)}\n`);
}

function reportRejection(error: unknown): void {
  const description = error instanceof Error ? error.message : String(error);
  process.stderr.write(`claim-office: ${description}\n`);
  process.exitCode = 1;
}
