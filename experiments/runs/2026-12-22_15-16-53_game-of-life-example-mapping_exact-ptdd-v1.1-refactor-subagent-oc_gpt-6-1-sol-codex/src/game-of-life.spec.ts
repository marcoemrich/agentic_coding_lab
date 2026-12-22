import { describe, expect, it } from "vitest";
import { nextGeneration } from "./game-of-life.js";

const surroundingCells: [number, number][] = [
  [-1, -1], [0, -1], [1, -1], [-1, 0],
  [1, 0], [-1, 1], [0, 1], [1, 1],
];

describe("nextGeneration", () => {
  it("empty living grid remains []", () => {
    expect(nextGeneration([])).toEqual([]);
  });
  it("single cell [(0,0)] dies to []", () => {
    expect(nextGeneration([[0, 0]])).toEqual([]);
  });
  it("adjacent cells [(0,1),(1,1)] both die to []", () => {
    expect(nextGeneration([[0, 1], [1, 1]])).toEqual([]);
  });
  it("live cell with exactly 2 neighbors survives", () => {
    expect(nextGeneration([[0, 0], [1, 0], [0, 1]])).toContainEqual([0, 0]);
  });
  it("live center (1,1) with exactly 3 neighbors survives", () => {
    expect(nextGeneration([[1, 1], [0, 0], [1, 0], [2, 0]])).toContainEqual([1, 1]);
  });
  it("live cell with each of 4 through 8 neighbors dies", () => {
    for (const count of [4, 5, 6, 7, 8]) {
      expect(nextGeneration([[0, 0], ...surroundingCells.slice(0, count)]))
        .not.toContainEqual([0, 0]);
    }
  });
  it("overpopulation diagram center (1,1) dies with its actual 6 neighbors", () => {
    expect(nextGeneration([
      [0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2],
    ])).not.toContainEqual([1, 1]);
  });
  it("dead (1,1) with 3 neighbors is born, completing a block", () => {
    const result = nextGeneration([[0, 0], [1, 0], [0, 1]]);
    expect(result).toHaveLength(4);
    expect(result).toEqual(expect.arrayContaining([[0, 0], [1, 0], [0, 1], [1, 1]]));
  });
  it("dead origin with 0,1,2,4,5,6,7,8 neighbors stays dead", () => {
    for (const count of [0, 1, 2, 4, 5, 6, 7, 8]) {
      expect(nextGeneration(surroundingCells.slice(0, count))).not.toContainEqual([0, 0]);
    }
  });
  it("vertical blinker becomes [(-1,1),(0,1),(1,1)]", () => {
    const result = nextGeneration([[0, 0], [0, 1], [0, 2]]);
    expect(result).toHaveLength(3);
    expect(result).toEqual(expect.arrayContaining([[-1, 1], [0, 1], [1, 1]]));
  });
  it("blinker returns to [(0,0),(0,1),(0,2)] after two generations", () => {
    const initial: [number, number][] = [[0, 0], [0, 1], [0, 2]];
    const result = nextGeneration(nextGeneration(initial));
    expect(result).toHaveLength(3);
    expect(result).toEqual(expect.arrayContaining(initial));
  });
  it("block [(0,0),(1,0),(0,1),(1,1)] stays unchanged", () => {
    const block: [number, number][] = [[0, 0], [1, 0], [0, 1], [1, 1]];
    const result = nextGeneration(block);
    expect(result).toHaveLength(4);
    expect(result).toEqual(expect.arrayContaining(block));
  });
  it("widely separated blinkers evolve across negative and positive x/y without grid bounds", () => {
    const centers: [number, number][] = [[-1_000_000_000, -1_000_000_000], [1_000_000_000, 1_000_000_000]];
    const initial = centers.flatMap(([x, y]): [number, number][] => [
      [x, y], [x, y + 1], [x, y + 2],
    ]);
    const expected = centers.flatMap(([x, y]): [number, number][] => [
      [x - 1, y + 1], [x, y + 1], [x + 1, y + 1],
    ]);
    const result = nextGeneration(initial);
    expect(result).toHaveLength(6);
    expect(result).toEqual(expect.arrayContaining(expected));
  });
  it("survival diagram evolves by stated rules to [(1,-1),(1,0),(0,1),(2,1)]", () => {
    const result = nextGeneration([[0, 0], [1, 0], [2, 0], [1, 2]]);
    expect(result).toHaveLength(4);
    expect(result).toEqual(expect.arrayContaining([[1, -1], [1, 0], [0, 1], [2, 1]]));
  });
});
