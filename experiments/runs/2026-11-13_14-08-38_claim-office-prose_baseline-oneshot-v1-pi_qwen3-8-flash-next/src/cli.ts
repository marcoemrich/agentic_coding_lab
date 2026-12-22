// CLI entry point for the MHPCO claim office.
// Reads a JSON scenario from stdin and writes the JSON results to stdout.

import { run, type Scenario } from './office.js';

function readAllStdin(): Promise<string> {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk: string) => {
      data += chunk;
    });
    process.stdin.on('end', () => resolve(data));
  });
}

async function main(): Promise<void> {
  const raw = await readAllStdin();
  const scenario = JSON.parse(raw) as Scenario;
  const output = run(scenario);
  process.stdout.write(JSON.stringify(output) + '\n');
}

main().catch((err) => {
  process.stderr.write(String(err) + '\n');
  process.exitCode = 1;
});
