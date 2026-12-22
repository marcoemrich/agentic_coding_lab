#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runScenario } from './claim-office.js';
export function executeCli(inputJson) {
    const input = JSON.parse(inputJson);
    const output = runScenario(input);
    return JSON.stringify(output);
}
function isMainModule() {
    if (!process.argv[1]) {
        return false;
    }
    try {
        return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
    }
    catch {
        return false;
    }
}
if (isMainModule()) {
    const rawInput = readFileSync(0, 'utf-8');
    process.stdout.write(`${executeCli(rawInput)}\n`);
}
