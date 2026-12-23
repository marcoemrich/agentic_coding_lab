declare module "node:fs" {
  export function readFileSync(fd: number | string, encoding: "utf8"): string;
}
declare module "node:child_process" {
  export interface SpawnSyncReturns<T> {
    status: number | null;
    stdout: T;
    stderr: T;
  }
  export function spawnSync(
    command: string,
    args: string[],
    options: { input: string; encoding: "utf8" },
  ): SpawnSyncReturns<string>;
}
declare const process: {
  stdout: { write(chunk: string): boolean };
  stderr: { write(chunk: string): boolean };
  exit(code?: number): never;
};
