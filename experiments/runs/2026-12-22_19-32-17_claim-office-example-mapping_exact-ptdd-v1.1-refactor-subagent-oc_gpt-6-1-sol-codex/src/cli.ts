import { readFileSync } from "node:fs";
import { processScenario } from "./scenario.js";

const scenario = JSON.parse(readFileSync(0, "utf8"));
const results = processScenario(scenario);
process.stdout.write(JSON.stringify({ results }));
