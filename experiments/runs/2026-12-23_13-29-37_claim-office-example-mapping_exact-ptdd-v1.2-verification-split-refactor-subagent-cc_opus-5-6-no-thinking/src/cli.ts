#!/usr/bin/env -S npx tsx
import { readFileSync } from "node:fs";
import { processScenario, type Scenario, type StepResult } from "./claim-office.js";

const STDIN = 0;

try {
  writeResults(processScenario(readScenario()));
} catch (error) {
  reportError(error);
}

function readScenario(): Scenario {
  return JSON.parse(readFileSync(STDIN, "utf8")) as Scenario;
}

function writeResults(results: StepResult[]): void {
  console.log(JSON.stringify({ results }));
}

function reportError(error: unknown): void {
  console.error(`claim-office: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
