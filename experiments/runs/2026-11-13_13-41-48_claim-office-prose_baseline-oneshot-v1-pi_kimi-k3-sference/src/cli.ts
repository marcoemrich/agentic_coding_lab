#!/usr/bin/env node
/**
 * claim-office CLI: reads a scenario JSON document from stdin and writes
 * the results JSON document to stdout.
 */

import { runScenario, Scenario } from './scenario';

function readStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', reject);
  });
}

async function main(): Promise<void> {
  const input = await readStdin();
  const scenario = JSON.parse(input) as Scenario;
  const results = runScenario(scenario);
  process.stdout.write(JSON.stringify({ results }) + '\n');
}

main().catch((error) => {
  process.stderr.write(`claim-office: ${(error as Error).message}\n`);
  process.exit(1);
});
