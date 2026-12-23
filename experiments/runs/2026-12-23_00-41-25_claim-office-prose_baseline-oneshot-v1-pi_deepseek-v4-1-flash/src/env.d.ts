declare module 'node:fs' {
  export function readFileSync(path: number | string, encoding: string): string;
}

declare const process: {
  stdout: { write(chunk: string): void };
};
