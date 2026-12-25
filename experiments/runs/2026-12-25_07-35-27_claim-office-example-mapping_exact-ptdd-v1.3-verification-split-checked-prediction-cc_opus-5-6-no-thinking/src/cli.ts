#!/usr/bin/env -S npx tsx
import { readFileSync } from "node:fs";
import { processScenario } from "./claim-office.js";

const STDIN = 0;

try {
  const scenario = JSON.parse(readFileSync(STDIN, "utf8"));
  process.stdout.write(`${JSON.stringify(processScenario(scenario))}\n`);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
