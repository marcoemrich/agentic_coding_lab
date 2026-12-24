import { readFileSync } from "node:fs";
import { parseScenario } from "./input.js";
import { runScenario } from "./scenario.js";

const STDIN = 0;

try {
  const scenario = parseScenario(JSON.parse(readFileSync(STDIN, "utf8")));
  const output = JSON.stringify({ results: runScenario(scenario) });
  process.stdout.write(`${output}\n`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`claim-office: ${message}\n`);
  process.exitCode = 1;
}
