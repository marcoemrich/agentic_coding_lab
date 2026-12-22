#!/usr/bin/env node
import { runScenario } from './engine.js';
import type { Scenario, ScenarioOutput } from './types.js';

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

export async function main(): Promise<void> {
  const raw = await readStdin();
  try {
    const scenario = JSON.parse(raw) as Scenario;
    const output: ScenarioOutput = { results: runScenario(scenario) };
    process.stdout.write(`${JSON.stringify(output)}\n`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exitCode = 1;
  }
}

void main();
