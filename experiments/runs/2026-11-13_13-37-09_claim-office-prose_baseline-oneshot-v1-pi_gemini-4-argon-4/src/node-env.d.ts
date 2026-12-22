declare module 'node:fs' {
  export function readFileSync(fd: number, encoding: string): string;
}

declare module 'node:url' {
  export function fileURLToPath(url: string): string;
}

declare const process: {
  argv: string[];
  stdout: {
    write(chunk: string): boolean;
  };
};
