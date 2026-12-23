import { readFileSync } from 'node:fs';
import { processScenario } from './office';
import type { Scenario } from './types';

function readStdin(): string {
  return readFileSync(0, 'utf8');
}

function main(): void {
  const input = readStdin();
  const scenario = JSON.parse(input) as Scenario;
  const output = processScenario(scenario);
  process.stdout.write(`${JSON.stringify(output)}\n`);
}

main();
