#!/usr/bin/env tsx
import { readFileSync } from "node:fs";
import { processScenario } from "./claim-office.js";

const STDIN = 0;

try {
  const scenario = JSON.parse(readFileSync(STDIN, "utf8"));
  console.log(JSON.stringify(processScenario(scenario)));
} catch (error) {
  console.error(`claim-office: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
