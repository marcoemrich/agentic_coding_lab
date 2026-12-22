#!/usr/bin/env node
/**
 * `claim-office` — MHPCO policy management CLI.
 *
 * Reads a JSON scenario from stdin and writes the JSON result document
 * to stdout. Refused scenarios (unknown item types, claims that are not
 * covered, negative damage amounts, ...) are reported on stderr and
 * make the process exit with a non-zero status.
 */
import { runScenario, ClaimOfficeError, type Scenario } from './claim-office.js';

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}

export async function main(): Promise<number> {
  let raw: string;
  try {
    raw = await readStdin();
  } catch (error) {
    process.stderr.write(`claim-office: cannot read stdin: ${String(error)}\n`);
    return 1;
  }

  let scenario: Scenario;
  try {
    scenario = JSON.parse(raw) as Scenario;
  } catch (error) {
    process.stderr.write(`claim-office: invalid JSON input: ${String(error)}\n`);
    return 1;
  }

  try {
    const { results } = runScenario(scenario);
    process.stdout.write(`${JSON.stringify({ results })}\n`);
    return 0;
  } catch (error) {
    const message =
      error instanceof ClaimOfficeError ? error.message : String(error);
    process.stderr.write(`claim-office: ${message}\n`);
    return 1;
  }
}

const exitCode = await main();
process.exitCode = exitCode;
