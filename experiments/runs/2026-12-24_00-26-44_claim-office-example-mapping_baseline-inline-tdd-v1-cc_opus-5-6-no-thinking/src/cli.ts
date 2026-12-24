#!/usr/bin/env -S npx tsx
import { readFileSync } from 'node:fs';
import { processScenario } from './claimOffice.js';
import { parseScenario } from './parseScenario.js';

const STDIN = 0;

try {
  const results = processScenario(parseScenario(readFileSync(STDIN, 'utf8')));
  process.stdout.write(`${JSON.stringify({ results })}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${(error as Error).message}\n`);
  process.exitCode = 1;
}
