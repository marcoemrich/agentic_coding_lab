#!/usr/bin/env -S npx tsx
import { readFileSync } from 'node:fs';
import { runScenario } from './scenario';

const STDIN = 0;

try {
  const result = runScenario(JSON.parse(readFileSync(STDIN, 'utf8')));
  process.stdout.write(`${JSON.stringify(result)}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
