#!/usr/bin/env tsx
import { readFileSync } from 'node:fs';
import { processScenario } from './claimOffice';
import { parseScenario } from './parseScenario';

const STDIN = 0;

try {
  const results = processScenario(parseScenario(readFileSync(STDIN, 'utf8')));
  console.log(JSON.stringify({ results }));
} catch (error) {
  console.error(`claim-office: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
