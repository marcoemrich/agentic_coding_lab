import { readFileSync } from 'node:fs';
import { run } from './office.js';

const input = JSON.parse(readFileSync(0, 'utf8'));
process.stdout.write(JSON.stringify(run(input)) + '\n');
