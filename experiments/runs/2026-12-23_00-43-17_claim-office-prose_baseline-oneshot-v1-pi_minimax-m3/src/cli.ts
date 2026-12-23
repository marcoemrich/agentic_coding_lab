#!/usr/bin/env node
import type { Scenario } from './types.js';

type ClaimOfficeModule = typeof import('./claimOffice.js');

async function loadClaimOffice(): Promise<ClaimOfficeModule> {
  try {
    return await import('./claimOffice.js');
  } catch (error: unknown) {
    // Plain Node (22.18+) can execute TypeScript directly, but unlike tsx it
    // does not remap a .js specifier to the .ts source. In that case, load the
    // source directly; npm/pnpm launchers and tsx take the branch above.
    if ((error as { code?: string }).code !== 'ERR_MODULE_NOT_FOUND') throw error;
    const typescriptSource = './claimOffice.ts';
    return (await import(typescriptSource)) as ClaimOfficeModule;
  }
}

async function readStdin(): Promise<string> {
  let input = '';
  for await (const chunk of process.stdin) input += String(chunk);
  return input;
}

async function main(): Promise<void> {
  const { processScenario } = await loadClaimOffice();
  const input = await readStdin();
  const scenario = JSON.parse(input) as Scenario;
  const result = processScenario(scenario);
  process.stdout.write(`${JSON.stringify(result)}\n`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
