import { processScenario } from './engine.js';
import type { ScenarioInput } from './types.js';

interface NodeReadableStream {
  setEncoding(encoding: string): void;
  on(event: string, listener: (chunk?: string) => void): void;
}

interface NodeWritableStream {
  write(data: string): void;
}

interface NodeProcess {
  stdin: NodeReadableStream;
  stdout: NodeWritableStream;
  argv: string[];
}

declare const process: NodeProcess;

export function runCli(inputJson: string): string {
  const input = JSON.parse(inputJson) as ScenarioInput;
  const output = processScenario(input);
  return JSON.stringify(output);
}

export function executeFromStream(
  stdin: NodeReadableStream,
  stdout: NodeWritableStream,
): void {
  stdin.setEncoding('utf-8');
  let buffer = '';
  stdin.on('data', (chunk?: string) => {
    if (chunk) {
      buffer += chunk;
    }
  });
  stdin.on('end', () => {
    const trimmed = buffer.trim();
    if (trimmed.length > 0) {
      stdout.write(`${runCli(trimmed)}\n`);
    }
  });
}

if (
  typeof process !== 'undefined' &&
  (process.argv[1]?.endsWith('cli.ts') || process.argv[1]?.endsWith('cli.js'))
) {
  executeFromStream(process.stdin, process.stdout);
}
