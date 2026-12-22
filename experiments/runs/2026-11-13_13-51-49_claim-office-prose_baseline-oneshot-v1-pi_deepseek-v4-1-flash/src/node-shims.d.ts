// Minimal ambient declarations for the Node.js built-ins used by the CLI.
// The kata template does not ship @types/node, so these keep `tsc --noEmit`
// clean without pulling in an extra dependency.
declare module "node:fs" {
  export function readFileSync(path: number | string, encoding: "utf8"): string;
}

declare module "node:child_process" {
  export interface SpawnSyncResult {
    status: number | null;
    stdout: string;
    stderr: string;
  }
  export function spawnSync(
    command: string,
    options: { input: string; encoding: "utf8" },
  ): SpawnSyncResult;
}

declare const process: {
  stdin: unknown;
  stdout: { write(chunk: string): void };
  stderr: { write(chunk: string): void };
  exitCode: number | undefined;
};
