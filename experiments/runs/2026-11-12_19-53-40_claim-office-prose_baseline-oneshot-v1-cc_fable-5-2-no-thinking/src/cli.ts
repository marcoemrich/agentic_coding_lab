#!/usr/bin/env tsx
import { readFileSync } from 'node:fs';
import { processDocument } from './claim-office';
import { ScenarioError } from './scenario';

const STDIN = 0;

try {
  process.stdout.write(`${processDocument(readFileSync(STDIN, 'utf8'))}\n`);
} catch (error) {
  if (!(error instanceof ScenarioError)) {
    throw error;
  }
  process.stderr.write(`claim-office: ${error.message}\n`);
  process.exitCode = 1;
}
