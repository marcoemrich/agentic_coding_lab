import { describe, it, expect } from "vitest";
import { nextGeneration } from "./game-of-life.js";

describe("Game of Life - Next Generation", () => {
  it("should return [] for an empty grid", () => {
    expect(nextGeneration([])).toEqual([]);
  });

  it("should kill a single cell with 0 neighbors — [(0,0)] -> []", () => {
    expect(nextGeneration([[0, 0]])).toEqual([]);
  });

  it("Rule 1 Underpopulation: should kill two adjacent cells, each with 1 neighbor — [(0,1), (1,1)] -> []", () => {
    expect(nextGeneration([[0, 1], [1, 1]])).toEqual([]);
  });

  it("Rule 2 Survival: should keep (1,0) alive with 2 live neighbors while its underpopulated neighbors die — [(0,0),(1,0),(2,0),(1,2)] -> [(1,-1),(1,0),(0,1),(2,1)]", () => {
    expect(nextGeneration([[0, 0], [1, 0], [2, 0], [1, 2]])).toEqual([[1, -1], [1, 0], [0, 1], [2, 1]]);
  });

  it("Rule 4 Reproduction: should bring dead cell (1,1) to life with exactly 3 live neighbors — [(0,0),(1,0),(0,1)] -> [(0,0),(1,0),(0,1),(1,1)]", () => {
    expect(nextGeneration([[0, 0], [1, 0], [0, 1]])).toEqual([[0, 0], [1, 0], [0, 1], [1, 1]]);
  });

  it("Rule 3 Overpopulation: should kill the center cell (1,1) with 6 live neighbors — [(0,0),(1,0),(2,0),(1,1),(0,2),(1,2),(2,2)] -> [(1,-1),(0,0),(1,0),(2,0),(0,2),(1,2),(2,2),(1,3)]", () => {
    expect(
      nextGeneration([[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]]),
    ).toEqual([[1, -1], [0, 0], [1, 0], [2, 0], [0, 2], [1, 2], [2, 2], [1, 3]]);
  });

  it("Block still life: should leave the block unchanged — [(0,0),(1,0),(0,1),(1,1)] -> [(0,0),(1,0),(0,1),(1,1)]", () => {
    expect(nextGeneration([[0, 0], [1, 0], [0, 1], [1, 1]])).toEqual([[0, 0], [1, 0], [0, 1], [1, 1]]);
  });

  it("Blinker Gen0 -> Gen1: should rotate the vertical blinker to horizontal, using negative coordinates — [(0,0),(0,1),(0,2)] -> [(-1,1),(0,1),(1,1)]", () => {
    expect(nextGeneration([[0, 0], [0, 1], [0, 2]])).toEqual([[-1, 1], [0, 1], [1, 1]]);
  });

  it("Blinker Gen1 -> Gen2: should rotate the horizontal blinker back to vertical — [(-1,1),(0,1),(1,1)] -> [(0,0),(0,1),(0,2)]", () => {
    expect(nextGeneration([[-1, 1], [0, 1], [1, 1]])).toEqual([[0, 0], [0, 1], [0, 2]]);
  });

  it("should handle a pattern entirely in negative coordinates — blinker at [(-5,-5),(-5,-4),(-5,-3)] -> [(-6,-4),(-5,-4),(-4,-4)]", () => {
    expect(nextGeneration([[-5, -5], [-5, -4], [-5, -3]])).toEqual([[-6, -4], [-5, -4], [-4, -4]]);
  });
});
