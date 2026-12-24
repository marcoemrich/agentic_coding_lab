import { readFileSync } from 'node:fs';
import { processScenario } from './office';

const STDIN = 0;

try {
  const output = processScenario(JSON.parse(readFileSync(STDIN, 'utf8')));
  process.stdout.write(`${JSON.stringify(output)}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
