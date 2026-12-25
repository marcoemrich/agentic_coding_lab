#!/usr/bin/env -S npx tsx
import { readFileSync } from "node:fs";
import { processScenario } from "./claim-office";

try {
  const scenario = JSON.parse(readFileSync(0, "utf8"));
  process.stdout.write(JSON.stringify(processScenario(scenario)));
} catch (error) {
  process.stderr.write(`claim-office: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
