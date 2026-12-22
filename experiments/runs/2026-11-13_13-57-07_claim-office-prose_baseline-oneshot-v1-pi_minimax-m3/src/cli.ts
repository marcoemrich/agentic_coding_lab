#!/usr/bin/env node
import { pathToFileURL } from "node:url";
import { validateScenario } from "./domain/validation.js";
import { runScenario } from "./scenario.js";
import type { Scenario } from "./domain/types.js";

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

export function parseScenario(input: string): Scenario {
  return validateScenario(JSON.parse(input));
}

export function formatOutput(scenario: Scenario): string {
  return JSON.stringify(runScenario(scenario));
}

export async function main(): Promise<void> {
  const raw = await readStdin();
  const scenario = parseScenario(raw);
  process.stdout.write(`${formatOutput(scenario)}\n`);
}

function isInvokedDirectly(): boolean {
  const entry = process.argv[1];
  if (entry === undefined) {
    return false;
  }
  return import.meta.url === pathToFileURL(entry).href;
}

if (isInvokedDirectly()) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exitCode = 1;
  });
}
