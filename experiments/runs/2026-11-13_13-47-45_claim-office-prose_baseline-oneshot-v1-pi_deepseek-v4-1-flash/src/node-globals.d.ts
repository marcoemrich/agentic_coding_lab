// Minimal ambient declarations for the Node globals the CLI relies on. The
// project does not ship @types/node, and the CLI only needs stdin/stdout.
declare const process: {
  stdin: AsyncIterable<Uint8Array>;
  stdout: { write(chunk: string): boolean };
  stderr: { write(chunk: string): boolean };
  exitCode: number | undefined;
};

declare const Buffer: {
  concat(chunks: Uint8Array[]): { toString(encoding: string): string };
};
