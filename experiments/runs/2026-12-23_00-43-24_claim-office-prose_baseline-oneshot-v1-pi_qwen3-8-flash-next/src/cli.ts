/**
 * `claim-office` CLI: reads a scenario JSON document from stdin, writes the
 * results document to stdout.
 */
import process from "node:process";
import { pathToFileURL } from "node:url";
import { processScenario } from "./scenario";
import type { Scenario, ScenarioOutput } from "./types";

/** Consume a JSON scenario from an async byte/string source and run it. */
export async function run(
  stdin: AsyncIterable<string | Uint8Array>,
): Promise<ScenarioOutput> {
  const chunks: Uint8Array[] = [];
  for await (const chunk of stdin) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  const scenario = JSON.parse(
    Buffer.concat(chunks).toString("utf8"),
  ) as Scenario;
  return processScenario(scenario);
}

export async function main(): Promise<void> {
  const output = await run(process.stdin);
  process.stdout.write(`${JSON.stringify(output)}\n`);
}

function isDirectExecution(): boolean {
  const entry = process.argv[1];
  return entry !== undefined && import.meta.url === pathToFileURL(entry).href;
}

if (isDirectExecution()) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exitCode = 1;
  });
}