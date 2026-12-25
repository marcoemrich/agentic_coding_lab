#!/usr/bin/env -S npx tsx
import { text } from "node:stream/consumers";
import { processScenario, type Scenario } from "./claim-office.js";

try {
  const scenario = JSON.parse(await text(process.stdin)) as Scenario;
  const results = processScenario(scenario);
  process.stdout.write(`${JSON.stringify({ results })}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${(error as Error).message}\n`);
  process.exitCode = 1;
}
