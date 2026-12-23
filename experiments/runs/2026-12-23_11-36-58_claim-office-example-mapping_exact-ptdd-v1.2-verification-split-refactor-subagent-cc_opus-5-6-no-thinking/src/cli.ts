#!/usr/bin/env tsx
import { text } from "node:stream/consumers";
import { processScenario, type Scenario, type StepResult } from "./scenario.js";

async function readScenario(): Promise<Scenario> {
  return JSON.parse(await text(process.stdin)) as Scenario;
}

function writeResults(results: StepResult[]): void {
  process.stdout.write(`${JSON.stringify({ results })}\n`);
}

function reportError(error: unknown): void {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}

try {
  writeResults(processScenario(await readScenario()));
} catch (error) {
  reportError(error);
}
