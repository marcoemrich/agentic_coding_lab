declare module 'node:fs' {
  export function readFileSync(fd: number | string, encoding: string): string;
}

declare const process: {
  argv: string[];
  stdout: {
    write(chunk: string): boolean;
  };
};
