#!/usr/bin/env tsx
/**
 * MHPCO claim office CLI — the `claim-office` executable.
 *
 * Reads a scenario JSON document from stdin and writes the results JSON
 * document to stdout (and nothing to stderr).
 */
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runScenario } from './office.js';
import type { Scenario } from './office.js';

/** Turns a raw scenario document into the results document. */
export function toOutput(input: string): string {
  const scenario = JSON.parse(input) as Scenario;
  return JSON.stringify(runScenario(scenario));
}

/** True when this file is the program that was actually executed. */
function invokedDirectly(): boolean {
  if (process.argv[1] === undefined) return false;
  try {
    // ESM module identity uses the real path, so compare realpath with
    // realpath (argv[1] may travel through a symlink, e.g. npx).
    const realEntry = realpathSync(resolve(process.argv[1]));
    return import.meta.url === pathToFileURL(realEntry).href;
  } catch {
    return false;
  }
}

if (invokedDirectly()) {
  const scenarioInput = readFileSync(0, 'utf8');
  writeFileSync(1, `${toOutput(scenarioInput)}\n`);
}
