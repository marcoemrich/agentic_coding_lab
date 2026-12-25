#!/usr/bin/env -S node --import tsx
import { readFileSync } from "node:fs";
import { processScenario } from "./claim-office";

const STDIN = 0;

try {
  console.log(JSON.stringify(processScenario(JSON.parse(readFileSync(STDIN, "utf8")))));
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
