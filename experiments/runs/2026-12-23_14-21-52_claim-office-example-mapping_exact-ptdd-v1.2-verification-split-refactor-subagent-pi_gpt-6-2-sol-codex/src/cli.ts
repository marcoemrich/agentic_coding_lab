import { readFileSync } from 'node:fs';
import { runScenario, type Scenario } from './claim-office.js';

const scenario = JSON.parse(readFileSync(process.stdin.fd, 'utf8')) as Scenario;
console.log(JSON.stringify(runScenario(scenario)));
