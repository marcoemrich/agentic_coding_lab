import { readFileSync } from 'node:fs';
import { run } from './office.js';

try {
  const {customer, steps} = JSON.parse(readFileSync(0, 'utf8'));
  const results = run(steps, customer.yearsWithMHPCO);
  console.log(JSON.stringify({results}));
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
