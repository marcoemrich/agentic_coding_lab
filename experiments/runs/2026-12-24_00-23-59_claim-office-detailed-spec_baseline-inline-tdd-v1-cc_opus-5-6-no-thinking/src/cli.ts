#!/usr/bin/env tsx
import { readFileSync } from 'node:fs';
import { parseScenario } from './input.js';
import { processScenario } from './scenario.js';

const STDIN = 0;

try {
  const results = processScenario(parseScenario(readFileSync(STDIN, 'utf8')));
  process.stdout.write(`${JSON.stringify({ results })}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
