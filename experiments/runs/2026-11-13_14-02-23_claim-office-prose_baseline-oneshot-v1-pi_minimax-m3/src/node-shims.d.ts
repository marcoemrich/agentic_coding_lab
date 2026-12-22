/**
 * Minimal ambient declarations for the few Node.js APIs used by the CLI.
 *
 * The kata intentionally ships without `@types/node`, so the handful of
 * globals and modules that are touched are declared here to keep the
 * TypeScript compiler happy.
 */

interface ClaimOfficeBuffer extends Uint8Array {
  toString(encoding?: string): string;
}

type Buffer = ClaimOfficeBuffer;

declare const Buffer: {
  from(chunk: unknown): ClaimOfficeBuffer;
  concat(chunks: ClaimOfficeBuffer[]): ClaimOfficeBuffer;
};

declare const process: {
  argv: string[];
  execPath: string;
  stdin: AsyncIterable<ClaimOfficeBuffer>;
  stdout: { write(chunk: string): boolean };
  stderr: { write(chunk: string): boolean };
  exitCode?: number;
};

declare module 'node:url' {
  export function pathToFileURL(path: string): { href: string };
}

declare module 'node:child_process' {
  export function execFileSync(
    command: string,
    args?: string[],
    options?: { input?: string; encoding?: string },
  ): string;
}
