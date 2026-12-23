#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { processScenario, type Scenario } from './claimOffice.js';

function main(): void {
  const input = readFileSync(0, 'utf8');
  const scenario = JSON.parse(input) as Scenario;
  const output = processScenario(scenario);
  process.stdout.write(`${JSON.stringify(output)}\n`);
}

try {
  main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}
