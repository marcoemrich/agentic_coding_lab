import { describe, expect, it } from "vitest";
import { nextGeneration } from "./game-of-life";

describe("nextGeneration", () => {
  it("empty living cells produce []", () => {
    expect(nextGeneration([])).toEqual([]);
  });
  it("single cell (0,0) with zero neighbors dies, producing []", () => {
    expect(nextGeneration([[0, 0]])).toEqual([]);
  });
  it("pair (0,1),(1,1) with one neighbor each dies, producing []", () => {
    expect(nextGeneration([[0, 1], [1, 1]])).toEqual([]);
  });
  it("live cell (0,0) with two neighbors survives", () => {
    expect(nextGeneration([[0, 0], [-1, 0], [1, 0]])).toContainEqual([0, 0]);
  });
  it("live cell (1,1) with three neighbors survives", () => {
    expect(nextGeneration([[1, 1], [0, 0], [1, 0], [2, 0]])).toContainEqual([1, 1]);
  });
  it("live cell (1,1) with four neighbors dies", () => {
    expect(nextGeneration([[1, 1], [0, 1], [2, 1], [1, 0], [1, 2]]))
      .not.toContainEqual([1, 1]);
  });
  it("live cell (0,0) with eight neighbors dies", () => {
    expect(nextGeneration([
      [-1, -1], [0, -1], [1, -1],
      [-1, 0], [0, 0], [1, 0],
      [-1, 1], [0, 1], [1, 1],
    ])).not.toContainEqual([0, 0]);
  });
  it("three-cell L reproduces at (1,1), producing a four-cell block", () => {
    expect(nextGeneration([[0, 0], [1, 0], [0, 1]]).sort())
      .toEqual([[0, 0], [1, 0], [0, 1], [1, 1]].sort());
  });
  it("dead cell (0,0) with two neighbors remains dead", () => {
    expect(nextGeneration([[-1, 0], [1, 0]])).not.toContainEqual([0, 0]);
  });
  it("dead cell (0,0) with four neighbors remains dead", () => {
    expect(nextGeneration([[-1, 0], [1, 0], [0, -1], [0, 1]]))
      .not.toContainEqual([0, 0]);
  });
  it("two distant isolated cells produce [], with no births at zero or one neighbor", () => {
    expect(nextGeneration([[0, 0], [100, 100]])).toEqual([]);
  });
  it("survival diagram follows rules, producing (1,-1),(1,0),(0,1),(2,1)", () => {
    expect(nextGeneration([[0, 0], [1, 0], [2, 0], [1, 2]]).sort())
      .toEqual([[1, -1], [1, 0], [0, 1], [2, 1]].sort());
  });
  it("overpopulation diagram follows rules, leaving the top and bottom rows alive", () => {
    expect(nextGeneration([
      [0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2],
    ]).sort()).toEqual([
      [1, -1], [0, 0], [1, 0], [2, 0], [0, 2], [1, 2], [2, 2], [1, 3],
    ].sort());
  });
  it("vertical blinker (0,0),(0,1),(0,2) becomes (-1,1),(0,1),(1,1)", () => {
    expect(nextGeneration([[0, 0], [0, 1], [0, 2]]).sort())
      .toEqual([[-1, 1], [0, 1], [1, 1]].sort());
  });
  it("blinker returns to (0,0),(0,1),(0,2) after two generations", () => {
    expect(nextGeneration(nextGeneration([[0, 0], [0, 1], [0, 2]])).sort())
      .toEqual([[0, 0], [0, 1], [0, 2]].sort());
  });
  it("block (0,0),(1,0),(0,1),(1,1) remains unchanged", () => {
    expect(nextGeneration([[0, 0], [1, 0], [0, 1], [1, 1]]).sort())
      .toEqual([[0, 0], [1, 0], [0, 1], [1, 1]].sort());
  });
  it("negative-coordinate blinker crosses negative x and y without clipping", () => {
    expect(nextGeneration([[-2, -3], [-2, -2], [-2, -1]]).sort())
      .toEqual([[-3, -2], [-2, -2], [-1, -2]].sort());
  });
  it("distant positive and negative blinkers evolve independently on the sparse grid", () => {
    expect(nextGeneration([
      [1000000000, 1000000000], [1000000000, 1000000001], [1000000000, 1000000002],
      [-1000000000, -1000000000], [-1000000000, -999999999], [-1000000000, -999999998],
    ]).sort()).toEqual([
      [999999999, 1000000001], [1000000000, 1000000001], [1000000001, 1000000001],
      [-1000000001, -999999999], [-1000000000, -999999999], [-999999999, -999999999],
    ].sort());
  });
});
