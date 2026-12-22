/**
 * claim-office CLI.
 *
 * Reads a JSON scenario document from stdin, processes its steps, and writes
 * a JSON document of the form { "results": [ ... ] } to stdout.
 */
import { processScenario } from './office.js';

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

async function main(): Promise<void> {
  const raw = await readStdin();
  const scenario = JSON.parse(raw);
  const results = processScenario(scenario);
  process.stdout.write(`${JSON.stringify({ results })}\n`);
}

main().catch((err: unknown) => {
  process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`);
  process.exitCode = 1;
});
