#!/usr/bin/env tsx
import { readFileSync } from "node:fs";
import { processScenario, type Scenario } from "./scenario.js";

const STDIN = 0;

try {
  const scenario = JSON.parse(readFileSync(STDIN, "utf8")) as Scenario;
  console.log(JSON.stringify({ results: processScenario(scenario) }));
} catch (error) {
  console.error(`claim-office: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
