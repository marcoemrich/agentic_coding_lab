import { readFileSync } from "node:fs";
import { runScenario, type Scenario } from "./scenario.js";

function main(): void {
  const raw = readFileSync(0, "utf8");
  const scenario = JSON.parse(raw) as Scenario;
  const output = runScenario(scenario);
  process.stdout.write(JSON.stringify(output));
}

try {
  main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}
