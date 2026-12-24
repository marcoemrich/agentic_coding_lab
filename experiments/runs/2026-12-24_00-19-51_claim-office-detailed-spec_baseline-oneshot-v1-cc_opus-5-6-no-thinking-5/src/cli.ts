#!/usr/bin/env tsx
import { readFileSync } from 'node:fs';
import { processScenario } from './claim-office.js';

try {
  const output = processScenario(JSON.parse(readFileSync(0, 'utf8')));
  process.stdout.write(`${JSON.stringify(output)}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
