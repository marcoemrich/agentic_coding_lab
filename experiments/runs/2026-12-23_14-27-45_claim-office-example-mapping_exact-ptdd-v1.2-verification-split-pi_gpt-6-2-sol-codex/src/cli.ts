import { readFileSync } from 'node:fs';

import { evaluate } from './office.js';

try {
  const scenario = JSON.parse(readFileSync(0, 'utf8')) as Parameters<typeof evaluate>[0];
  console.log(JSON.stringify(evaluate(scenario)));
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
