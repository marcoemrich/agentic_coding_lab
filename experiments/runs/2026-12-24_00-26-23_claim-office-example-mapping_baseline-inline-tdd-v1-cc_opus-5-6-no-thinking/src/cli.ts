#!/usr/bin/env -S npx tsx
import { readFileSync } from 'node:fs';
import { processScenario, type Scenario } from './scenario';

const STDIN = 0;

try {
  const scenario = JSON.parse(readFileSync(STDIN, 'utf8')) as Scenario;
  const results = processScenario(scenario);
  process.stdout.write(`${JSON.stringify({ results })}\n`);
} catch (error) {
  process.stderr.write(`Error: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
