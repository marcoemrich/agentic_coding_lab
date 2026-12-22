#!/usr/bin/env -S npx tsx
import { runScenario, type Scenario } from './claimOffice.js';

async function readStdin(): Promise<string> {
  const decoder = new TextDecoder();
  let text = '';
  for await (const chunk of process.stdin) text += decoder.decode(chunk, { stream: true });
  return text + decoder.decode();
}

async function main(): Promise<void> {
  try {
    const scenario = JSON.parse(await readStdin()) as Scenario;
    process.stdout.write(JSON.stringify(runScenario(scenario)) + '\n');
  } catch (error) {
    process.stderr.write(`claim-office: ${(error as Error).message}\n`);
    process.exitCode = 1;
  }
}

void main();
