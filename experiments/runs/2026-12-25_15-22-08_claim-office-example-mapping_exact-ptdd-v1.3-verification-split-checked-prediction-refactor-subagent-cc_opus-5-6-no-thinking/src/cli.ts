#!/usr/bin/env tsx
import { readFileSync } from "node:fs";
import { processScenario, type Scenario } from "./claim-office.js";

const STDIN = 0;

try {
  const scenario: Scenario = JSON.parse(readFileSync(STDIN, "utf8"));
  const outcome = processScenario(scenario);
  process.stdout.write(`${JSON.stringify(outcome)}\n`);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
