// Minimal Node typings (the project does not depend on @types/node).
declare const process: {
  stdin: AsyncIterable<Uint8Array>;
  stdout: { write(text: string): void };
  stderr: { write(text: string): void };
  exitCode?: number;
};

declare module 'node:child_process' {
  export function execFileSync(file: string, options: { input: string; encoding: 'utf8' }): string;
}
