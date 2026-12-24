#!/usr/bin/env -S npx tsx
import { readFileSync } from 'node:fs';
import { processScenario, type Scenario } from './office';

const STDIN = 0;

try {
  const scenario = JSON.parse(readFileSync(STDIN, 'utf8')) as Scenario;
  process.stdout.write(`${JSON.stringify(processScenario(scenario))}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${(error as Error).message}\n`);
  process.exitCode = 1;
}
