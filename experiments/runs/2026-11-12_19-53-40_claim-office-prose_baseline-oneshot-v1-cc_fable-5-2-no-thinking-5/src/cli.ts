import { processScenario } from './office';
import { parseScenario } from './scenario';

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`stdin is not valid JSON: ${(error as Error).message}`);
  }
}

async function main(): Promise<void> {
  const scenario = parseScenario(parseJson(await readStdin()));
  process.stdout.write(`${JSON.stringify(processScenario(scenario))}\n`);
}

main().catch((error: unknown) => {
  process.stderr.write(`claim-office: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
