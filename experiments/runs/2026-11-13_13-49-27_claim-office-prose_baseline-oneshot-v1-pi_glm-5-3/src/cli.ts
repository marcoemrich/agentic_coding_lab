#!/usr/bin/env node
import { readFileSync } from 'node:fs';

import { processScenario } from './office.js';

function main(): void {
  const input = JSON.parse(readFileSync(0, 'utf-8'));
  const output = processScenario(input);
  process.stdout.write(`${JSON.stringify(output)}\n`);
}

main();
