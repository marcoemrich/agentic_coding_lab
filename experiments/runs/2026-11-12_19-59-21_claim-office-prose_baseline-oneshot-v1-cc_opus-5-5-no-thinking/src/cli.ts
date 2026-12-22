#!/usr/bin/env node
import { runScenario, type Scenario } from './claimOffice.js';

const readStdin = async (): Promise<string> => {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString('utf8');
};

try {
  const scenario = JSON.parse(await readStdin()) as Scenario;
  process.stdout.write(JSON.stringify(runScenario(scenario)) + '\n');
} catch (error) {
  process.stderr.write(`claim-office: ${(error as Error).message}\n`);
  process.exit(1);
}
