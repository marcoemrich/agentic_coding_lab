#!/usr/bin/env tsx
import { readFileSync } from "node:fs";
import { runScenario } from "./claim-office.js";
import type { Scenario } from "./claim-office.js";

const STDIN = 0;

try {
  const scenario = JSON.parse(readFileSync(STDIN, "utf8")) as Scenario;
  process.stdout.write(`${JSON.stringify({ results: runScenario(scenario) })}\n`);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
