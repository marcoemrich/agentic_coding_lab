#!/usr/bin/env tsx
import { readFileSync } from "node:fs";
import { processScenario } from "./claim-office.js";
import type { Scenario } from "./scenario.js";

try {
  const scenario = JSON.parse(readFileSync(process.stdin.fd, "utf8")) as Scenario;
  console.log(JSON.stringify(processScenario(scenario)));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
