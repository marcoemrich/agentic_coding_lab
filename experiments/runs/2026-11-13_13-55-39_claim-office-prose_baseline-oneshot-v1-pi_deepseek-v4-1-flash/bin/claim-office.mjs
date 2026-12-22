#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const cli = join(here, '..', 'src', 'cli.ts');
const result = spawnSync('pnpm', ['exec', 'tsx', cli], { stdio: 'inherit' });
process.exit(result.status ?? 1);
