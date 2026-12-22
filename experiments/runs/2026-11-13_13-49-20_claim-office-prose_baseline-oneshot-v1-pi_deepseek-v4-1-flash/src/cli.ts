#!/usr/bin/env node
// `claim-office`: reads a JSON scenario from stdin, writes the JSON results to
// stdout. Diagnostics go to stderr and a failure exits non-zero, so no partial
// `results` document is ever emitted.

import { run } from './run';

async function readStdin(): Promise<string> {
  let input = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) {
    input += chunk;
  }
  return input;
}

async function main(): Promise<void> {
  const output = run(await readStdin());
  process.stdout.write(`${output}\n`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
