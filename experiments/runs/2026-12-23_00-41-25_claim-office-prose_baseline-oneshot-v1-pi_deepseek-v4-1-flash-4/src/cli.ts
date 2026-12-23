#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { runScenario } from './engine.js';
import { Scenario } from './types.js';

const main = (): void => {
  const raw = readFileSync(0, 'utf8');
  const scenario = JSON.parse(raw) as Scenario;
  const output = runScenario(scenario);
  process.stdout.write(`${JSON.stringify(output)}\n`);
};

main();
