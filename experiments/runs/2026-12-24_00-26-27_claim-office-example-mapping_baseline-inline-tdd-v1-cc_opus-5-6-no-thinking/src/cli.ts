#!/usr/bin/env -S npx tsx
import { readFileSync } from 'node:fs';
import { runScenario, type Scenario } from './scenario.js';

const STDIN = 0;

try {
  const scenario = JSON.parse(readFileSync(STDIN, 'utf8')) as Scenario;
  const results = runScenario(scenario);
  process.stdout.write(`${JSON.stringify({ results })}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
