import { runScenario } from './claim-office.js';
import { ScenarioInput } from './types.js';

declare const process: {
  stdin: {
    on(event: 'data', listener: (chunk: string) => void): void;
    on(event: 'end', listener: () => void): void;
    setEncoding(encoding: string): void;
  };
  stdout: {
    write(chunk: string): void;
  };
};

function main(): void {
  const chunks: string[] = [];
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk: string) => {
    chunks.push(chunk);
  });
  process.stdin.on('end', () => {
    const rawInput = chunks.join('');
    if (!rawInput.trim()) {
      return;
    }
    const scenario = JSON.parse(rawInput) as ScenarioInput;
    const output = runScenario(scenario);
    process.stdout.write(`${JSON.stringify(output)}\n`);
  });
}

main();
