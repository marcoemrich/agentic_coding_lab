import { readFileSync } from 'node:fs';
import { runScenario, type Scenario } from './office.js';

function reportCliFailure(error: unknown): void {
  process.stderr.write((error instanceof Error ? error.message : String(error)) + '\n');
  process.exitCode = 1;
}

try {
  const scenario = JSON.parse(readFileSync(0, 'utf8')) as Scenario;
  const output = runScenario(scenario);
  process.stdout.write(JSON.stringify(output) + '\n');
} catch (error) {
  reportCliFailure(error);
}
