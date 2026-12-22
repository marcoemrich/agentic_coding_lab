#!/usr/bin/env node
/** CLI entry point: reads a scenario as JSON from stdin, writes results to stdout. */
import { ClaimOfficeError } from './errors';
import { runScenario } from './scenario';
import type { Scenario } from './types';

const EXIT_FAILURE = 1;

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString('utf8');
}

function parseScenario(raw: string): Scenario {
  const parsed = JSON.parse(raw) as Scenario;
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.steps)) {
    throw new ClaimOfficeError('invalid scenario: expected an object with a steps array');
  }
  return parsed;
}

async function main(): Promise<void> {
  const raw = await readStdin();
  const scenario = parseScenario(raw);
  const { results } = runScenario(scenario);
  process.stdout.write(`${JSON.stringify({ results })}\n`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = EXIT_FAILURE;
});
