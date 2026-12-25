#!/usr/bin/env -S npx tsx
import { readFileSync } from "node:fs";
import { runScenario, type Scenario } from "./claim-office";

const STDIN = 0;
const scenario = JSON.parse(readFileSync(STDIN, "utf8")) as Scenario;
process.stdout.write(`${JSON.stringify(runScenario(scenario))}\n`);
