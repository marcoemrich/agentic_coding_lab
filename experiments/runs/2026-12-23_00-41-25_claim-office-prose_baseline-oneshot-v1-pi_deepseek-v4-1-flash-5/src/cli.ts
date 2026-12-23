import { processScenario } from './claimOffice.js';

declare const process: {
  stdin: AsyncIterable<string | Uint8Array>;
  stdout: { write(data: string): boolean };
  stderr: { write(data: string): boolean };
  exitCode?: number;
};

async function readStdin(): Promise<string> {
  let input = '';
  for await (const chunk of process.stdin) {
    input += typeof chunk === 'string' ? chunk : new TextDecoder().decode(chunk);
  }
  return input;
}

async function main(): Promise<void> {
  const input = await readStdin();
  const scenario = JSON.parse(input);
  const output = processScenario(scenario);
  process.stdout.write(`${JSON.stringify(output)}\n`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
