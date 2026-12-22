import { describe, expect, it } from "vitest";
import { nextGeneration } from "./game-of-life";

describe("nextGeneration", () => {
  it("returns [] for an empty generation", () => {
    expect(nextGeneration([])).toEqual([]);
  });
  it("single cell [(0,0)] dies with zero neighbors: []", () => {
    expect(nextGeneration([[0, 0]])).toEqual([]);
  });
  it("underpopulation example [(0,1),(1,1)] dies: []", () => {
    expect(nextGeneration([[0, 1], [1, 1]])).toEqual([]);
  });
  it("a live cell with exactly 2 neighbors survives", () => {
    expect(nextGeneration([[0, 0], [0, 1], [0, 2]])).toContainEqual([0, 1]);
  });
  it("survival example: live (1,1) with exactly 3 neighbors survives", () => {
    expect(nextGeneration([[1, 1], [0, 0], [1, 0], [2, 0]])).toContainEqual([1, 1]);
  });
  it("overpopulation example: live (1,1) with exactly 4 neighbors dies", () => {
    expect(nextGeneration([[1, 1], [1, 0], [0, 1], [2, 1], [1, 2]]))
      .not.toContainEqual([1, 1]);
  });
  it("a live cell with all 8 neighbors dies", () => {
    expect(nextGeneration([
      [-1, -1], [0, -1], [1, -1],
      [-1, 0], [0, 0], [1, 0],
      [-1, 1], [0, 1], [1, 1],
    ])).not.toContainEqual([0, 0]);
  });
  it("a dead cell with exactly 2 neighbors stays dead", () => {
    expect(nextGeneration([[-1, 0], [1, 0]])).not.toContainEqual([0, 0]);
  });
  it("a dead cell with exactly 4 neighbors stays dead", () => {
    expect(nextGeneration([[0, -1], [-1, 0], [1, 0], [0, 1]]))
      .not.toContainEqual([0, 0]);
  });
  it("reproduction example [(0,0),(1,0),(0,1)] becomes a four-cell block", () => {
    expect(nextGeneration([[0, 0], [1, 0], [0, 1]]).sort())
      .toEqual([[0, 0], [0, 1], [1, 0], [1, 1]].sort());
  });
  it("survival diagram follows neighbor rules: [(1,-1),(1,0),(0,1),(2,1)]", () => {
    expect(nextGeneration([[0, 0], [1, 0], [2, 0], [1, 2]]).sort())
      .toEqual([[1, -1], [1, 0], [0, 1], [2, 1]].sort());
  });
  it("overpopulation diagram: center (1,1) with 6 neighbors dies", () => {
    expect(nextGeneration([
      [0, 0], [1, 0], [2, 0],
      [1, 1],
      [0, 2], [1, 2], [2, 2],
    ])).not.toContainEqual([1, 1]);
  });
  it("blinker [(0,0),(0,1),(0,2)] becomes [(-1,1),(0,1),(1,1)]", () => {
    expect(nextGeneration([[0, 0], [0, 1], [0, 2]]).sort())
      .toEqual([[-1, 1], [0, 1], [1, 1]].sort());
  });
  it("blinker returns to [(0,0),(0,1),(0,2)] after 2 generations", () => {
    expect(nextGeneration(nextGeneration([[0, 0], [0, 1], [0, 2]])).sort())
      .toEqual([[0, 0], [0, 1], [0, 2]].sort());
  });
  it("block [(0,0),(1,0),(0,1),(1,1)] is unchanged", () => {
    expect(nextGeneration([[0, 0], [1, 0], [0, 1], [1, 1]]).sort())
      .toEqual([[0, 0], [1, 0], [0, 1], [1, 1]].sort());
  });
  it("sparse blinkers at +/-1000000 evolve independently across both coordinate axes", () => {
    expect(nextGeneration([
      [-1000000, 1000000], [-1000000, 1000001], [-1000000, 1000002],
      [1000000, -1000000], [1000000, -999999], [1000000, -999998],
    ]).sort()).toEqual([
      [-1000001, 1000001], [-1000000, 1000001], [-999999, 1000001],
      [999999, -999999], [1000000, -999999], [1000001, -999999],
    ].sort());
  });
});
