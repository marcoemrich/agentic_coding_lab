// CLI entry point for the `claim-office` executable.
// Reads a scenario JSON document from stdin and writes the results as
// a JSON document to stdout.

import { runScenario } from './claimOffice.js';
import type { Scenario } from './model.js';

async function main(): Promise<void> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk as Buffer);
  }
  const input = Buffer.concat(chunks).toString('utf8');
  const scenario = JSON.parse(input) as Scenario;
  const output = runScenario(scenario);
  process.stdout.write(JSON.stringify(output) + '\n');
}

main().catch((error: unknown) => {
  process.stderr.write(String(error instanceof Error ? error.message : error) + '\n');
  process.exit(1);
});
