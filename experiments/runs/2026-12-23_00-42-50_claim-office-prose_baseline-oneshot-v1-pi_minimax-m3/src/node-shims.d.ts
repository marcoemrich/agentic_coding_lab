// Minimal ambient declarations so the project type-checks without @types/node.
// The runtime environment (tsx/node) provides these APIs.

declare module 'node:fs' {
  export function readFileSync(fd: number, encoding: 'utf8'): string;
}

declare const process: {
  readonly stdout: { write(data: string): void };
  readonly stderr: { write(data: string): void };
  exitCode: number;
};
