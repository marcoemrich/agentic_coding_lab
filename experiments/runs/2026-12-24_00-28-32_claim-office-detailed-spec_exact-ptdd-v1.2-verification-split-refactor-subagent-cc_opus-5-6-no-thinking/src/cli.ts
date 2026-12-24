#!/usr/bin/env tsx
import { readFileSync } from "node:fs";
import { processScenario } from "./claim-office";
import type { Scenario, StepResult } from "./scenario";

const STDIN = 0;

function parseScenario(document: string): Scenario {
  return JSON.parse(document) as Scenario;
}

function formatResults(results: StepResult[]): string {
  return `${JSON.stringify({ results })}\n`;
}

function describeError(error: unknown): string {
  return `${error instanceof Error ? error.message : String(error)}\n`;
}

try {
  const scenario = parseScenario(readFileSync(STDIN, "utf8"));
  process.stdout.write(formatResults(processScenario(scenario)));
} catch (error) {
  process.stderr.write(describeError(error));
  process.exitCode = 1;
}
