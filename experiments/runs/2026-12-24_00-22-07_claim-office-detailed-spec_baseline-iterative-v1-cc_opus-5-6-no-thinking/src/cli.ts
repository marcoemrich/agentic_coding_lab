#!/usr/bin/env -S npx tsx
import { readFileSync } from "node:fs";
import { processScenario } from "./claim-office";

const STDIN = 0;

try {
  const output = processScenario(JSON.parse(readFileSync(STDIN, "utf8")));
  process.stdout.write(`${JSON.stringify(output)}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${error instanceof Error ? error.message : error}\n`);
  process.exitCode = 1;
}
