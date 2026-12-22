import { describe, expect, it } from "vitest";
import { nextGeneration } from "./game-of-life";

describe("nextGeneration", () => {
  const neighborsOfOrigin: [number, number][] = [
    [-1, -1], [0, -1], [1, -1], [-1, 0],
    [1, 0], [-1, 1], [0, 1], [1, 1],
  ];

  it("empty living cells produce []", () => {
    expect(nextGeneration([])).toEqual([]);
  });
  it("single cell [(0,0)] dies and produces []", () => {
    expect(nextGeneration([[0, 0]])).toEqual([]);
  });
  it("underpopulation pair [(0,1),(1,1)] produces []", () => {
    expect(nextGeneration([[0, 1], [1, 1]])).toEqual([]);
  });
  it("a live center with exactly 2 neighbors survives", () => {
    expect(nextGeneration([[-1, 0], [0, 0], [1, 0]])).toContainEqual([0, 0]);
  });
  it("a live center with exactly 3 neighbors survives (written survival rule)", () => {
    expect(nextGeneration([[0, 0], [-1, 0], [0, 1], [1, 0]])).toContainEqual([0, 0]);
  });
  it("a live center with 4 through 8 neighbors dies", () => {
    for (let count = 4; count <= 8; count++) {
      expect(nextGeneration([[0, 0], ...neighborsOfOrigin.slice(0, count)])).not.toContainEqual([0, 0]);
    }
  });
  it("reproduction turns [(0,0),(1,0),(0,1)] into a four-cell block", () => {
    expect(nextGeneration([[0, 0], [1, 0], [0, 1]]).sort()).toEqual(
      [[0, 0], [1, 0], [0, 1], [1, 1]].sort(),
    );
  });
  it("a dead center with 0,1,2,4,5,6,7,8 neighbors stays dead", () => {
    for (const count of [0, 1, 2, 4, 5, 6, 7, 8]) {
      expect(nextGeneration(neighborsOfOrigin.slice(0, count))).not.toContainEqual([0, 0]);
    }
  });
  it("blinker [(0,0),(0,1),(0,2)] becomes [(-1,1),(0,1),(1,1)]", () => {
    expect(nextGeneration([[0, 0], [0, 1], [0, 2]]).sort()).toEqual(
      [[-1, 1], [0, 1], [1, 1]].sort(),
    );
  });
  it("block [(0,0),(1,0),(0,1),(1,1)] remains unchanged", () => {
    expect(nextGeneration([[0, 0], [1, 0], [0, 1], [1, 1]]).sort()).toEqual(
      [[0, 0], [1, 0], [0, 1], [1, 1]].sort(),
    );
  });
  it("overpopulation diagram center (1,1) dies under the written rule", () => {
    expect(nextGeneration([
      [0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2],
    ])).not.toContainEqual([1, 1]);
  });
  it("blinker returns to [(0,0),(0,1),(0,2)] after two generations", () => {
    expect(nextGeneration(nextGeneration([[0, 0], [0, 1], [0, 2]])).sort()).toEqual(
      [[0, 0], [0, 1], [0, 2]].sort(),
    );
  });
  it("distant blinkers expand across positive and negative x/y without bounds", () => {
    const distance = 1_000_000_000;
    expect(nextGeneration([
      [distance, -distance - 1], [distance, -distance], [distance, -distance + 1],
      [-distance - 1, distance], [-distance, distance], [-distance + 1, distance],
    ]).sort()).toEqual([
      [distance - 1, -distance], [distance, -distance], [distance + 1, -distance],
      [-distance, distance - 1], [-distance, distance], [-distance, distance + 1],
    ].sort());
  });
});
