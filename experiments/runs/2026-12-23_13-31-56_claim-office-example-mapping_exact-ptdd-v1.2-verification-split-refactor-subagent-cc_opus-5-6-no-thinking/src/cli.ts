import { readFileSync } from "node:fs";
import { processScenario, type Scenario } from "./claim-office";

const STDIN = 0;

try {
  const scenario = JSON.parse(readFileSync(STDIN, "utf8")) as Scenario;
  console.log(JSON.stringify(processScenario(scenario)));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
