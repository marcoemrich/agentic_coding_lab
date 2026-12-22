import { describe, expect, it } from "vitest";
import { nextGeneration } from "./game-of-life";

describe("nextGeneration", () => {
  it("keeps an empty grid empty: [] -> []", () => {
    expect(nextGeneration([])).toEqual([]);
  });
  it("kills a single cell at (0,0): []", () => {
    expect(nextGeneration([[0, 0]])).toEqual([]);
  });
  it("kills the pair (0,1), (1,1) with one neighbor each: []", () => {
    expect(nextGeneration([[0, 1], [1, 1]])).toEqual([]);
  });
  it("keeps a live cell with exactly two neighbors alive", () => {
    expect(nextGeneration([[0, 1], [1, 1], [2, 1]])).toContainEqual([1, 1]);
  });
  it("keeps the annotated live center (1,1) with three neighbors alive", () => {
    expect(nextGeneration([[1, 1], [0, 0], [1, 0], [2, 0]])).toContainEqual([1, 1]);
  });
  it("kills the annotated live center (1,1) with four neighbors", () => {
    expect(nextGeneration([[1, 1], [0, 1], [2, 1], [1, 0], [1, 2]]))
      .not.toContainEqual([1, 1]);
  });
  it("evolves the six-neighbor overpopulation diagram to eight cells under Conway's rules", () => {
    const result = nextGeneration([
      [0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2],
    ]);
    expect(result).toHaveLength(8);
    expect(result).toEqual(expect.arrayContaining([
      [1, -1], [0, 0], [1, 0], [2, 0], [0, 2], [1, 2], [2, 2], [1, 3],
    ]));
  });
  it("births (1,1) from the reproduction example's three-cell corner", () => {
    const result = nextGeneration([[0, 0], [1, 0], [0, 1]]);
    expect(result).toHaveLength(4);
    expect(result).toEqual(expect.arrayContaining([[0, 0], [1, 0], [0, 1], [1, 1]]));
  });
  it("leaves the block [(0,0),(1,0),(0,1),(1,1)] unchanged", () => {
    const result = nextGeneration([[0, 0], [1, 0], [0, 1], [1, 1]]);
    expect(result).toHaveLength(4);
    expect(result).toEqual(expect.arrayContaining([[0, 0], [1, 0], [0, 1], [1, 1]]));
  });
  it("turns [(0,0),(0,1),(0,2)] into [(-1,1),(0,1),(1,1)]", () => {
    const result = nextGeneration([[0, 0], [0, 1], [0, 2]]);
    expect(result).toHaveLength(3);
    expect(result).toEqual(expect.arrayContaining([[-1, 1], [0, 1], [1, 1]]));
  });
  it("returns the blinker to its original cells after two generations", () => {
    const result = nextGeneration(nextGeneration([[0, 0], [0, 1], [0, 2]]));
    expect(result).toHaveLength(3);
    expect(result).toEqual(expect.arrayContaining([[0, 0], [0, 1], [0, 2]]));
  });
  it("keeps a dead center with two live neighbors dead", () => {
    expect(nextGeneration([[0, 1], [2, 1]])).not.toContainEqual([1, 1]);
  });
  it("keeps a dead center with four live neighbors dead", () => {
    expect(nextGeneration([[0, 1], [2, 1], [1, 0], [1, 2]]))
      .not.toContainEqual([1, 1]);
  });
  it("evolves distant patterns across positive and negative x/y without grid bounds", () => {
    const result = nextGeneration([
      [-1000000000, 999999999], [-1000000000, 1000000000], [-1000000000, 1000000001],
      [1000000000, -1000000001], [1000000000, -1000000000], [1000000000, -999999999],
    ]);
    expect(result).toHaveLength(6);
    expect(result).toEqual(expect.arrayContaining([
      [-1000000001, 1000000000], [-1000000000, 1000000000], [-999999999, 1000000000],
      [999999999, -1000000000], [1000000000, -1000000000], [1000000001, -1000000000],
    ]));
  });
});
