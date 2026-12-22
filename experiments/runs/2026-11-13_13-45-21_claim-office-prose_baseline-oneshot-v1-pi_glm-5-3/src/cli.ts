#!/usr/bin/env node
/**
 * claim-office — MHPCO command-line executable.
 *
 * Reads a JSON scenario from stdin and writes the corresponding results as a
 * JSON document to stdout.
 */
import { readFileSync } from "node:fs";
import { processScenario, type Scenario } from "./claim-office.js";

function main(): void {
  const stdin = readFileSync(0, "utf8");
  const scenario = JSON.parse(stdin) as Scenario;
  const output = processScenario(scenario);
  process.stdout.write(JSON.stringify(output) + "\n");
}

main();
