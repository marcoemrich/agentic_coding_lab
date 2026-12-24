#!/usr/bin/env tsx
import { readFileSync } from 'node:fs';
import { processScenario, type Scenario } from './scenario';

try {
  const scenario = JSON.parse(readFileSync(0, 'utf8')) as Scenario;
  const results = processScenario(scenario);
  process.stdout.write(`${JSON.stringify({ results })}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${error instanceof Error ? error.message : error}\n`);
  process.exitCode = 1;
}
