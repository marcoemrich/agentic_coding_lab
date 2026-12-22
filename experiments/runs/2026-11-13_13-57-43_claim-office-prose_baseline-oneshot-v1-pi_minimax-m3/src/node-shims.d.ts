/**
 * Minimal ambient declarations for the few Node APIs used in the test suite.
 * The kata environment does not ship the official Node type definitions.
 */

declare module 'node:child_process' {
  export function execFileSync(
    command: string,
    args?: string[],
    options?: { input?: string; encoding?: string; cwd?: string },
  ): string;
}
