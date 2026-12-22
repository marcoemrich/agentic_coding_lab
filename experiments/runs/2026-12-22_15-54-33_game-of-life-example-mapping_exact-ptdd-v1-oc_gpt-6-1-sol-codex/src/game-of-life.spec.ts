import { describe, expect, it } from "vitest";
import { nextGeneration } from "./game-of-life";

const neighborRing: [number, number][] = [
  [-1, -1], [0, -1], [1, -1], [-1, 0],
  [1, 0], [-1, 1], [0, 1], [1, 1],
];

describe("nextGeneration", () => {
  it("returns [] for an empty grid", () => {
    expect(nextGeneration([])).toEqual([]);
  });
  it("kills the single cell [(0,0)] -> []", () => {
    expect(nextGeneration([[0, 0]])).toEqual([]);
  });
  it("kills the one-neighbor pair [(0,1),(1,1)] -> []", () => {
    expect(nextGeneration([[0, 1], [1, 1]])).toEqual([]);
  });
  it("keeps a live cell with exactly 2 live neighbors", () => {
    expect(nextGeneration([[-1, 0], [0, 0], [1, 0]])).toContainEqual([0, 0]);
  });
  it("keeps live center (1,1) with exactly 3 live neighbors", () => {
    expect(nextGeneration([[0, 0], [1, 0], [2, 0], [1, 1]])).toContainEqual([1, 1]);
  });
  it("kills live center (1,1) with exactly 4 live neighbors", () => {
    expect(nextGeneration([[1, 1], [0, 1], [2, 1], [1, 0], [1, 2]]))
      .not.toContainEqual([1, 1]);
  });
  it("kills a live center with each of 5, 6, 7, and 8 neighbors", () => {
    for (const count of [5, 6, 7, 8]) {
      expect(nextGeneration([[0, 0], ...neighborRing.slice(0, count)]), `neighbors: ${count}`)
        .not.toContainEqual([0, 0]);
    }
  });
  it("leaves a dead center dead with 0, 1, 2, 4, 5, 6, 7, or 8 neighbors", () => {
    for (const count of [0, 1, 2, 4, 5, 6, 7, 8]) {
      expect(nextGeneration(neighborRing.slice(0, count)), `neighbors: ${count}`)
        .not.toContainEqual([0, 0]);
    }
  });
  it("reproduces dead (1,1): [(0,0),(1,0),(0,1)] -> a four-cell block", () => {
    expect(nextGeneration([[0, 0], [1, 0], [0, 1]]).sort())
      .toEqual([[0, 0], [0, 1], [1, 0], [1, 1]].sort());
  });
  it("applies the survival diagram on an infinite grid -> [(0,1),(2,1),(1,2),(1,3)]", () => {
    expect(nextGeneration([[0, 2], [1, 2], [2, 2], [1, 0]]).sort())
      .toEqual([[0, 1], [2, 1], [1, 2], [1, 3]].sort());
  });
  it("applies the overpopulation diagram -> six row cells and births (1,-1),(1,3), without center", () => {
    expect(nextGeneration([
      [0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2],
    ]).sort()).toEqual([
      [0, 0], [1, 0], [2, 0], [0, 2], [1, 2], [2, 2], [1, -1], [1, 3],
    ].sort());
  });
  it("oscillates [(0,0),(0,1),(0,2)] -> [(-1,1),(0,1),(1,1)]", () => {
    expect(nextGeneration([[0, 0], [0, 1], [0, 2]]).sort())
      .toEqual([[-1, 1], [0, 1], [1, 1]].sort());
  });
  it("returns the blinker to [(0,0),(0,1),(0,2)] after two generations", () => {
    const first = nextGeneration([[0, 0], [0, 1], [0, 2]]);
    expect(nextGeneration(first).sort()).toEqual([[0, 0], [0, 1], [0, 2]].sort());
  });
  it("keeps block [(0,0),(1,0),(0,1),(1,1)] unchanged", () => {
    expect(nextGeneration([[0, 0], [1, 0], [0, 1], [1, 1]]).sort())
      .toEqual([[0, 0], [1, 0], [0, 1], [1, 1]].sort());
  });
  it("oscillates at negative x/y -> [(-5,-3),(-4,-3),(-3,-3)]", () => {
    expect(nextGeneration([[-4, -4], [-4, -3], [-4, -2]]).sort())
      .toEqual([[-5, -3], [-4, -3], [-3, -3]].sort());
  });
  it("evolves independent blinkers near (+1000000000,+1000000000) and (-1000000000,-1000000000)", () => {
    const distance = 1_000_000_000;
    expect(nextGeneration([
      [distance, distance], [distance, distance + 1], [distance, distance + 2],
      [-distance, -distance], [-distance, -distance + 1], [-distance, -distance + 2],
    ]).sort()).toEqual([
      [distance - 1, distance + 1], [distance, distance + 1], [distance + 1, distance + 1],
      [-distance - 1, -distance + 1], [-distance, -distance + 1], [-distance + 1, -distance + 1],
    ].sort());
  });
});
