#!/usr/bin/env node
/**
 * `claim-office` executable.
 *
 * Prefers the compiled TypeScript output in `dist/`, otherwise falls back to
 * running the sources through the tsx loader. stdin/stdout are forwarded
 * unchanged so the tool can be used as a plain filter.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const compiled = resolve(root, 'dist/cli.js');
const source = resolve(root, 'src/cli.ts');

const args = process.argv.slice(2);
const useCompiled = existsSync(compiled);
const command = process.execPath;
const commandArgs = useCompiled
  ? [compiled, ...args]
  : ['--import', 'tsx/esm', source, ...args];

const child = spawn(command, commandArgs, { stdio: 'inherit' });
child.on('exit', (code, signal) => {
  if (signal !== null) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
child.on('error', (error) => {
  process.stderr.write(`${error.message}\n`);
  process.exit(1);
});
