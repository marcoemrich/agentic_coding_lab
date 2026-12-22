#!/usr/bin/env -S npx tsx
import { runScenario } from "./engine.js";
import { Scenario } from "./types.js";

/** Read the whole stdin stream as text. */
async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

function parseScenario(input: string): Scenario {
  const parsed: unknown = JSON.parse(input);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("input must be a JSON object");
  }
  const scenario = parsed as Scenario;
  if (typeof scenario.customer !== "object" || scenario.customer === null) {
    throw new Error("input must contain a customer");
  }
  if (!Array.isArray(scenario.steps)) {
    throw new Error("input must contain a steps array");
  }
  return scenario;
}

async function main(): Promise<void> {
  const input = await readStdin();
  const scenario = parseScenario(input);
  const output = runScenario(scenario);
  process.stdout.write(`${JSON.stringify(output)}\n`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
