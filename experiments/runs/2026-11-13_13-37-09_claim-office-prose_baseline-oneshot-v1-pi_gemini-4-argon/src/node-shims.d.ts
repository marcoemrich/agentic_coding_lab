declare module 'node:fs' {
  export function readFileSync(fd: number | string, encoding: string): string;
  export function realpathSync(path: string): string;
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
