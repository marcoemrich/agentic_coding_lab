#!/usr/bin/env -S npx tsx
import { readFileSync } from 'node:fs';
import { parseScenario } from './parse-scenario';
import { runScenario } from './scenario';

try {
  const results = runScenario(parseScenario(readFileSync(0, 'utf8')));
  process.stdout.write(`${JSON.stringify({ results })}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
