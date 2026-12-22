#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { executeScenario } from './claim-office.js';
import { ScenarioInput } from './types.js';

const STDIN_FD = 0;

export function runCli(rawInput: string): string {
  const parsed = JSON.parse(rawInput) as ScenarioInput;
  const output = executeScenario(parsed);
  return JSON.stringify(output);
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  return Boolean(entry && (entry.endsWith('cli.ts') || entry.endsWith('cli.js') || entry.endsWith('claim-office')));
}

if (isMainModule()) {
  const input = readFileSync(STDIN_FD, 'utf-8');
  process.stdout.write(`${runCli(input)}\n`);
}
