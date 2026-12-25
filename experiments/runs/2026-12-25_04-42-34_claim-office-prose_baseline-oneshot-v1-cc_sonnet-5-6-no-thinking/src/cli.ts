import { text } from 'node:stream/consumers';
import { runScenario } from './scenario';

try {
  const scenario = JSON.parse(await text(process.stdin));
  process.stdout.write(`${JSON.stringify(runScenario(scenario))}\n`);
} catch (error) {
  process.stderr.write(`claim-office: ${error instanceof Error ? error.message : error}\n`);
  process.exitCode = 1;
}
