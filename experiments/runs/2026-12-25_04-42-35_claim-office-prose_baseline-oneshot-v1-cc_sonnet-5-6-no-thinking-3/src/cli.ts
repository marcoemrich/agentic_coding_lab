import { text } from 'node:stream/consumers';
import { runScenario } from './scenario';

try {
  const output = runScenario(JSON.parse(await text(process.stdin)));
  process.stdout.write(`${JSON.stringify(output)}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
