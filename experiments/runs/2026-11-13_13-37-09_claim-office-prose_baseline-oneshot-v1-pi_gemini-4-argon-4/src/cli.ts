#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { executeScenario } from './engine.js';
import { ScenarioInput } from './types.js';

export function runCli(rawInput: string): string {
  const input = JSON.parse(rawInput) as ScenarioInput;
  const output = executeScenario(input);
  return JSON.stringify(output);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const stdinContent = readFileSync(0, 'utf-8');
  process.stdout.write(`${runCli(stdinContent)}\n`);
}
