#!/usr/bin/env node
/**
 * `claim-office` CLI.
 *
 * Reads a JSON scenario from stdin and writes the JSON result document to
 * stdout.
 *
 * Usage:  echo '{...}' | claim-office
 */

import { runScenario } from './office.js';
import type { Scenario } from './types.js';

/* Minimal ambient declarations so that the CLI compiles without the
 * Node type definitions being installed. */
declare const process: {
  stdin: AsyncIterable<Uint8Array | string>;
  stdout: { write(chunk: string): unknown };
  stderr: { write(chunk: string): unknown };
  exitCode?: number;
};

declare class TextDecoder {
  constructor(label?: string);
  decode(input?: Uint8Array, options?: { stream?: boolean }): string;
}

async function readStdin(): Promise<string> {
  const decoder = new TextDecoder();
  let text = '';

  for await (const chunk of process.stdin) {
    text += typeof chunk === 'string' ? chunk : decoder.decode(chunk, { stream: true });
  }

  return text + decoder.decode();
}

export async function main(): Promise<void> {
  const input = await readStdin();
  const scenario = JSON.parse(input) as Scenario;
  const result = runScenario(scenario);
  process.stdout.write(`${JSON.stringify(result)}\n`);
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
