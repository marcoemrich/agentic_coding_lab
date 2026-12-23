#!/usr/bin/env tsx
import { readFileSync } from "node:fs";
import { processScenario, type Scenario, type StepResult } from "./scenario.js";

const STDIN = 0;
const REJECTED = 1;

try {
  writeResults(processScenario(readScenario()));
} catch (error) {
  reportRejection(error as Error);
}

function readScenario(): Scenario {
  return JSON.parse(readFileSync(STDIN, "utf8")) as Scenario;
}

function writeResults(results: StepResult[]): void {
  process.stdout.write(`${JSON.stringify({ results })}\n`);
}

function reportRejection({ message }: Error): void {
  process.stderr.write(`${message}\n`);
  process.exitCode = REJECTED;
}
