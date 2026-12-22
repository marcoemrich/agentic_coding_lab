/**
 * claim-office CLI entry point.
 *
 * Reads a scenario JSON document from stdin and writes the results JSON
 * document to stdout:
 *
 *   { "results": [ { "premium": n } | { "payout": n, "remainingCap": n } ] }
 */

import { runScenario } from './office.js';
import type { Scenario } from './types.js';

async function readStdin(): Promise<string> {
  let data = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) {
    data += chunk as string;
  }
  return data;
}

async function main(): Promise<void> {
  const raw = await readStdin();
  let scenario: Scenario;
  try {
    scenario = JSON.parse(raw) as Scenario;
  } catch (err) {
    process.stderr.write(`claim-office: invalid JSON on stdin: ${String(err)}\n`);
    process.exit(1);
  }
  const results = runScenario(scenario);
  process.stdout.write(JSON.stringify({ results }) + '\n');
}

main().catch((err: unknown) => {
  process.stderr.write(`claim-office: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
