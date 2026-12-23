import { readFileSync } from 'node:fs';
import { run } from './scenario.js';

try {
  const scenario = JSON.parse(readFileSync(0, 'utf8'));
  console.log(JSON.stringify(run(scenario)));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
