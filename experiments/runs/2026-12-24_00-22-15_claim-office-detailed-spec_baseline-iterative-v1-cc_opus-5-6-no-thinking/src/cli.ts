#!/usr/bin/env tsx
import { processScenario } from "./office.js";

// Minimal typing of the Node global; the project does not depend on @types/node.
declare const process: {
  stdin: AsyncIterable<string> & { setEncoding(encoding: "utf8"): void };
  stdout: { write(text: string): void };
  stderr: { write(text: string): void };
  exitCode?: number;
};

async function readStdin(): Promise<string> {
  process.stdin.setEncoding("utf8");
  let text = "";
  for await (const chunk of process.stdin) {
    text += chunk;
  }
  return text;
}

async function main(): Promise<void> {
  try {
    const output = processScenario(JSON.parse(await readStdin()));
    process.stdout.write(`${JSON.stringify(output)}\n`);
  } catch (error) {
    process.stderr.write(`claim-office: ${error instanceof Error ? error.message : error}\n`);
    process.exitCode = 1;
  }
}

void main();
