declare module 'node:url' {
  export function pathToFileURL(path: string): URL;
}

declare const process: {
  argv: string[];
  stdin: AsyncIterable<string | Buffer>;
  stdout: { write(chunk: string): void };
  stderr: { write(chunk: string): void };
  exitCode?: number;
};

declare class Buffer extends Uint8Array {
  static from(value: string | Uint8Array): Buffer;
  static concat(chunks: Buffer[]): Buffer;
  toString(encoding?: string): string;
}
