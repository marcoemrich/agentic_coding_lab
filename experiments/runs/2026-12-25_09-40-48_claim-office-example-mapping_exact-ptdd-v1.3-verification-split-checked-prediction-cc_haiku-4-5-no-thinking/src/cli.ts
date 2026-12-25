import { stdin, stdout, stderr } from "process";
import { parseInput } from "./claim-office.js";

async function main() {
  let inputData = "";

  stdin.setEncoding("utf-8");

  for await (const chunk of stdin) {
    inputData += chunk;
  }

  try {
    const input = JSON.parse(inputData);
    const output = parseInput(input);
    stdout.write(JSON.stringify(output) + "\n");
  } catch (error) {
    stderr.write(`Error: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  }
}

main().catch((error) => {
  stderr.write(`Fatal error: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
