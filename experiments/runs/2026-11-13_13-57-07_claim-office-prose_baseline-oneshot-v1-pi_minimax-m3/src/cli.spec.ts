import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { formatOutput, parseScenario } from "./cli.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const CLI = resolve(HERE, "cli.ts");
const TSX = resolve(HERE, "../node_modules/.bin/tsx");

function runCli(input: string): Promise<{ stdout: string; stderr: string; code: number }> {
  return new Promise((resolvePromise) => {
    const child = spawn(TSX, [CLI], { stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on("close", (code) => {
      resolvePromise({ stdout, stderr, code: code ?? 0 });
    });
    child.stdin.write(input);
    child.stdin.end();
  });
}

describe("cli", () => {
  it("formats the output of a scenario", () => {
    const output = formatOutput(
      parseScenario(
        JSON.stringify({
          customer: { yearsWithMHPCO: 0 },
          steps: [{ op: "quote", items: [{ type: "sword", material: "steel", enchantment: 3, cursed: false }] }],
        }),
      ),
    );
    expect(JSON.parse(output)).toEqual({ results: [{ premium: 115 }] });
  });

  it("rejects malformed input", () => {
    expect(() => parseScenario("[]")).toThrow(/customer/);
    expect(() => parseScenario("{}")).toThrow(/customer/);
  });

  it("reads a scenario from stdin and writes the results to stdout", async () => {
    const input = JSON.stringify({
      customer: { yearsWithMHPCO: 5 },
      steps: [
        { op: "quote", items: [{ type: "amulet", material: "silver", enchantment: 2, cursed: false }] },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fire", damages: [{ itemType: "amulet", amount: 200 }] },
        },
      ],
    });
    const result = await runCli(input);
    expect(result.code).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    });
  });

  it("reports errors on stderr", async () => {
    const result = await runCli("{ not json");
    expect(result.code).not.toBe(0);
    expect(result.stderr.length).toBeGreaterThan(0);
  });
});
