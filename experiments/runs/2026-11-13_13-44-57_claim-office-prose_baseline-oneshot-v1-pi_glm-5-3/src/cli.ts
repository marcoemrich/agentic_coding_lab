import { readFileSync } from 'node:fs';
import { runScenario } from './engine.js';
import type { Output, Scenario } from './types.js';

/**
 * claim-office CLI: reads a scenario JSON document from stdin and writes
 * the results as a JSON document to stdout.
 */
export function main(): void {
  const input = readFileSync(0, 'utf-8');
  const scenario = JSON.parse(input) as Scenario;
  const results = runScenario(scenario);
  const output: Output = { results };
  process.stdout.write(`${JSON.stringify(output)}\n`);
}

main();
