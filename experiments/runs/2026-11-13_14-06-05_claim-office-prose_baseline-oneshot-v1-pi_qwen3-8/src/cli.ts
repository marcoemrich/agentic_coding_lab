// CLI entry point for the `claim-office` executable.
// Reads a scenario JSON document from stdin and writes the results JSON
// document to stdout. Nothing is written to stderr on success.

import { processScenario, type Scenario } from "./claimOffice.js";

function readStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => {
      data += chunk;
    });
    process.stdin.on("end", () => resolve(data));
    process.stdin.on("error", (err) => reject(err));
  });
}

async function main(): Promise<void> {
  const input = await readStdin();
  const scenario = JSON.parse(input) as Scenario;
  const output = processScenario(scenario);
  process.stdout.write(JSON.stringify(output) + "\n");
}

main().catch((err) => {
  process.stdout.write(
    JSON.stringify({ error: err instanceof Error ? err.message : String(err) }) +
      "\n",
  );
  process.exit(1);
});
