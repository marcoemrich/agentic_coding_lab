import { readFileSync } from 'node:fs';
import { run } from './run';

const STDIN = 0;

try {
  process.stdout.write(`${run(readFileSync(STDIN, 'utf8'))}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${(error as Error).message}\n`);
  process.exitCode = 1;
}
