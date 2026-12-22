#!/usr/bin/env -S npx tsx
import { runScenario } from './office.js';

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString('utf8');
}

try {
  const input = JSON.parse(await readStdin());
  process.stdout.write(JSON.stringify(runScenario(input)) + '\n');
} catch (err) {
  process.stderr.write(`claim-office: ${(err as Error).message}\n`);
  process.exit(1);
}
