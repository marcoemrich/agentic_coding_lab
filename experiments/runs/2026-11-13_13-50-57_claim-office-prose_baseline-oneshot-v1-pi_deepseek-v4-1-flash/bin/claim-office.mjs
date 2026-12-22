#!/usr/bin/env node
/**
 * `claim-office` executable shim.
 *
 * The kata requires an executable named `claim-office` that reads a JSON
 * scenario from stdin and writes results to stdout. The real entry point is
 * `src/cli.ts`; this shim forwards to it through tsx so the command works from
 * a checkout without a build step.
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const cli = join(here, '..', 'src', 'cli.ts');

const child = spawn(process.execPath, ['--import', 'tsx', cli], {
  stdio: ['inherit', 'inherit', 'inherit'],
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});
