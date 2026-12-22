import { describe, expect, it } from "vitest";
import { nextGeneration } from "./game-of-life";

describe("nextGeneration", () => {
  const originNeighbors: [number, number][] = [
    [-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1],
  ];

  it("returns [] for an empty grid", () => {
    expect(nextGeneration([])).toEqual([]);
  });
  it("kills the single cell (0,0), returning []", () => {
    expect(nextGeneration([[0, 0]])).toEqual([]);
  });
  it("kills the one-neighbor pair [(0,1),(1,1)], returning []", () => {
    expect(nextGeneration([[0, 1], [1, 1]])).toEqual([]);
  });
  it("keeps a live center with exactly 2 live neighbors", () => {
    expect(nextGeneration([[-1, 0], [0, 0], [1, 0]])).toContainEqual([0, 0]);
  });
  it("keeps a live center (1,1) with exactly 3 live neighbors", () => {
    expect(nextGeneration([[0, 0], [1, 0], [2, 0], [1, 1]])).toContainEqual([1, 1]);
  });
  it("kills a live center (1,1) with exactly 4 live neighbors", () => {
    expect(nextGeneration([[1, 1], [0, 1], [2, 1], [1, 0], [1, 2]]))
      .not.toContainEqual([1, 1]);
  });
  it("kills a live center with each of 5 through 8 live neighbors", () => {
    for (const count of [5, 6, 7, 8]) {
      expect(nextGeneration([[0, 0], ...originNeighbors.slice(0, count)]))
        .not.toContainEqual([0, 0]);
    }
  });
  it("births (1,1) from [(0,0),(1,0),(0,1)], producing a block", () => {
    expect(new Set(nextGeneration([[0, 0], [1, 0], [0, 1]]).map(cell => cell.join(","))))
      .toEqual(new Set(["0,0", "1,0", "0,1", "1,1"]));
  });
  it("leaves a dead center dead with 0, 1, 2, or 4 through 8 neighbors", () => {
    for (const count of [0, 1, 2, 4, 5, 6, 7, 8]) {
      expect(nextGeneration(originNeighbors.slice(0, count))).not.toContainEqual([0, 0]);
    }
  });
  it("transforms the overpopulation input by Conway's rules to eight living cells", () => {
    const cells: [number, number][] = [
      [0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2],
    ];
    expect(new Set(nextGeneration(cells).map(cell => cell.join(","))))
      .toEqual(new Set(["1,-1", "0,0", "1,0", "2,0", "0,2", "1,2", "2,2", "1,3"]));
  });
  it("transforms blinker [(0,0),(0,1),(0,2)] to [(-1,1),(0,1),(1,1)]", () => {
    expect(new Set(nextGeneration([[0, 0], [0, 1], [0, 2]]).map(cell => cell.join(","))))
      .toEqual(new Set(["-1,1", "0,1", "1,1"]));
  });
  it("returns the blinker to its original coordinates after 2 generations", () => {
    const cells: [number, number][] = [[0, 0], [0, 1], [0, 2]];
    expect(new Set(nextGeneration(nextGeneration(cells)).map(cell => cell.join(","))))
      .toEqual(new Set(["0,0", "0,1", "0,2"]));
  });
  it("leaves block [(0,0),(1,0),(0,1),(1,1)] unchanged", () => {
    expect(new Set(nextGeneration([[0, 0], [1, 0], [0, 1], [1, 1]]).map(cell => cell.join(","))))
      .toEqual(new Set(["0,0", "1,0", "0,1", "1,1"]));
  });
  it("evolves a blinker across negative x and y coordinates", () => {
    expect(new Set(nextGeneration([[-2, -3], [-2, -2], [-2, -1]]).map(cell => cell.join(","))))
      .toEqual(new Set(["-3,-2", "-2,-2", "-1,-2"]));
  });
  it("evolves distant positive and negative patterns independently on a sparse grid", () => {
    const distance = 1_000_000_000;
    const cells: [number, number][] = [
      [distance, distance], [distance, distance + 1], [distance, distance + 2],
      [-distance, -distance], [-distance + 1, -distance],
      [-distance, -distance + 1], [-distance + 1, -distance + 1],
    ];
    const expected: [number, number][] = [
      [distance - 1, distance + 1], [distance, distance + 1], [distance + 1, distance + 1],
      [-distance, -distance], [-distance + 1, -distance],
      [-distance, -distance + 1], [-distance + 1, -distance + 1],
    ];
    const result = nextGeneration(cells);
    expect(result).toHaveLength(7);
    expect(new Set(result.map(cell => cell.join(","))))
      .toEqual(new Set(expected.map(cell => cell.join(","))));
  });
});
