#!/usr/bin/env -S npx --no-update-notifier tsx
import { readFileSync } from "node:fs";
import { runScenario } from "./scenario.js";

const STDIN = 0;

try {
  const scenario = JSON.parse(readFileSync(STDIN, "utf8"));
  process.stdout.write(`${JSON.stringify(runScenario(scenario))}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${error instanceof Error ? error.message : error}\n`);
  process.exitCode = 1;
}
