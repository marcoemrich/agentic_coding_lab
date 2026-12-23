declare const process: {
  stdin: AsyncIterable<unknown>;
  stdout: { write(data: string): unknown };
  stderr: { write(data: string): unknown };
  exitCode: number;
};
