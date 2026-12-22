#!/usr/bin/env node
// claim-office CLI: reads a JSON scenario from stdin, writes JSON results to stdout.
import { runScenario } from './office.js';
import type { Scenario } from './types.js';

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

const input = await readStdin();
const scenario = JSON.parse(input) as Scenario;
const results = runScenario(scenario);
process.stdout.write(JSON.stringify({ results }) + '\n');
