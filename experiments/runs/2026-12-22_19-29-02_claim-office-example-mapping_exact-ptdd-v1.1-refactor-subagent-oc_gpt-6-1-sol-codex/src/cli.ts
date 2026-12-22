import { readFileSync } from 'node:fs';
import { executeScenario, type Scenario } from './scenario.js';

try {
  const scenario: Scenario = JSON.parse(readFileSync(0, 'utf8'));
  process.stdout.write(JSON.stringify(executeScenario(scenario)) + '\n');
} catch (error) {
  process.stderr.write((error instanceof Error ? error.message : String(error)) + '\n');
  process.exitCode = 1;
}
