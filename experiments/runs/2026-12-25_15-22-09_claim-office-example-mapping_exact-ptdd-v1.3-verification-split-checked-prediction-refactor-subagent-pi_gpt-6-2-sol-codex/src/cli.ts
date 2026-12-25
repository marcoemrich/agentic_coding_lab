import { readFileSync } from 'node:fs';
import { runScenario } from './scenario.js';

try {
  const scenario = JSON.parse(readFileSync(0, 'utf8')) as Parameters<typeof runScenario>[0];
  console.log(JSON.stringify(runScenario(scenario)));
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
