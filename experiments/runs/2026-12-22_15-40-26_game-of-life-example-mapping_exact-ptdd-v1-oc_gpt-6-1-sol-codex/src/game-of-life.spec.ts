import { describe, expect, it } from "vitest";
import { nextGeneration } from "./game-of-life";

describe("nextGeneration", () => {
  it("empty living cells produce []", () => {
    expect(nextGeneration([])).toEqual([]);
  });
  it("single cell [(0,0)] dies and produces []", () => {
    expect(nextGeneration([[0, 0]])).toEqual([]);
  });
  it("underpopulation pair [(0,1),(1,1)] produces []", () => {
    expect(nextGeneration([[0, 1], [1, 1]])).toEqual([]);
  });
  it("live cell (0,0) with 2 live neighbors survives", () => {
    expect(nextGeneration([[-1, -1], [0, 0], [1, 1]])).toContainEqual([0, 0]);
  });
  it("live cell (0,0) with 3 live neighbors survives", () => {
    expect(nextGeneration([[0, 0], [-1, -1], [0, -1], [1, -1]])).toContainEqual([0, 0]);
  });
  it("live cell (0,0) with 4 live neighbors dies", () => {
    expect(nextGeneration([[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]])).not.toContainEqual([0, 0]);
  });
  it("live cell (0,0) with 8 live neighbors dies", () => {
    expect(nextGeneration([
      [-1, -1], [0, -1], [1, -1],
      [-1, 0], [0, 0], [1, 0],
      [-1, 1], [0, 1], [1, 1],
    ])).not.toContainEqual([0, 0]);
  });
  it("dead cell (0,0) with 2 live neighbors remains dead", () => {
    expect(nextGeneration([[-1, -1], [1, 1]])).not.toContainEqual([0, 0]);
  });
  it("dead cell (0,0) with 4 live neighbors remains dead", () => {
    expect(nextGeneration([[-1, 0], [1, 0], [0, -1], [0, 1]])).not.toContainEqual([0, 0]);
  });
  it("reproduction L [(0,0),(1,0),(0,1)] becomes a 2x2 block", () => {
    const result = nextGeneration([[0, 0], [1, 0], [0, 1]]);
    expect(result).toHaveLength(4);
    expect(result).toEqual(expect.arrayContaining([[0, 0], [1, 0], [0, 1], [1, 1]]));
  });
  it("survival illustration follows rules: [(1,0),(0,1),(1,-1),(2,1)]", () => {
    const result = nextGeneration([[0, 0], [1, 0], [2, 0], [1, 2]]);
    expect(result).toHaveLength(4);
    expect(result).toEqual(expect.arrayContaining([[1, 0], [0, 1], [1, -1], [2, 1]]));
  });
  it("overpopulation illustration loses center (1,1), retaining the two rows and 2 outward births", () => {
    const result = nextGeneration([
      [0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2],
    ]);
    expect(result).toHaveLength(8);
    expect(result).toEqual(expect.arrayContaining([
      [0, 0], [1, 0], [2, 0], [0, 2], [1, 2], [2, 2], [1, -1], [1, 3],
    ]));
  });
  it("blinker [(0,0),(0,1),(0,2)] becomes [(-1,1),(0,1),(1,1)]", () => {
    const result = nextGeneration([[0, 0], [0, 1], [0, 2]]);
    expect(result).toHaveLength(3);
    expect(result).toEqual(expect.arrayContaining([[-1, 1], [0, 1], [1, 1]]));
  });
  it("blinker returns to [(0,0),(0,1),(0,2)] after 2 generations", () => {
    const result = nextGeneration(nextGeneration([[0, 0], [0, 1], [0, 2]]));
    expect(result).toHaveLength(3);
    expect(result).toEqual(expect.arrayContaining([[0, 0], [0, 1], [0, 2]]));
  });
  it("block [(0,0),(1,0),(0,1),(1,1)] remains unchanged", () => {
    const result = nextGeneration([[0, 0], [1, 0], [0, 1], [1, 1]]);
    expect(result).toHaveLength(4);
    expect(result).toEqual(expect.arrayContaining([[0, 0], [1, 0], [0, 1], [1, 1]]));
  });
  it("negative x/y blinker [(-2,-3),(-2,-2),(-2,-1)] becomes [(-3,-2),(-2,-2),(-1,-2)]", () => {
    const result = nextGeneration([[-2, -3], [-2, -2], [-2, -1]]);
    expect(result).toHaveLength(3);
    expect(result).toEqual(expect.arrayContaining([[-3, -2], [-2, -2], [-1, -2]]));
  });
  it("widely separated blinkers at +/-1000000000 evolve independently without grid bounds", () => {
    const result = nextGeneration([
      [1000000000, 999999999], [1000000000, 1000000000], [1000000000, 1000000001],
      [-1000000000, -1000000001], [-1000000000, -1000000000], [-1000000000, -999999999],
    ]);
    expect(result).toHaveLength(6);
    expect(result).toEqual(expect.arrayContaining([
      [999999999, 1000000000], [1000000000, 1000000000], [1000000001, 1000000000],
      [-1000000001, -1000000000], [-1000000000, -1000000000], [-999999999, -1000000000],
    ]));
  });
});
