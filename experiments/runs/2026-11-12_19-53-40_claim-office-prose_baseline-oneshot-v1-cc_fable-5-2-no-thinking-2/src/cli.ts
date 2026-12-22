import { runScenario } from './office';
import { InputError, parseScenario } from './parse';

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
    throw new InputError(`stdin is not valid JSON: ${(error as Error).message}`);
  }
}

async function main(): Promise<void> {
  try {
    const scenario = parseScenario(parseJson(await readStdin()));
    process.stdout.write(`${JSON.stringify(runScenario(scenario))}\n`);
  } catch (error) {
    process.stderr.write(`claim-office: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}

void main();
