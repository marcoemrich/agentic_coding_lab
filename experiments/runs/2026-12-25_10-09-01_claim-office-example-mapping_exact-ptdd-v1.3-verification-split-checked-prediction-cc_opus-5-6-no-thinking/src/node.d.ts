// Minimal typings for the Node APIs used here; the project does not depend on @types/node.
declare module "node:child_process" {
  export function spawnSync(
    command: string,
    args: string[],
    options: { input: string; encoding: "utf8" },
  ): { status: number | null; stdout: string; stderr: string };
}

declare module "node:stream/consumers" {
  export function text(stream: unknown): Promise<string>;
}

declare const process: {
  stdin: unknown;
  stdout: { write(text: string): void };
  stderr: { write(text: string): void };
  exitCode?: number;
};
