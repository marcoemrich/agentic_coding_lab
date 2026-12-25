#!/usr/bin/env -S npx tsx
import { readFileSync } from "node:fs";
import { processScenario, type Scenario } from "./claim-office.js";

const STDIN = 0;

try {
  const scenario = JSON.parse(readFileSync(STDIN, "utf8")) as Scenario;
  process.stdout.write(JSON.stringify(processScenario(scenario)));
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
