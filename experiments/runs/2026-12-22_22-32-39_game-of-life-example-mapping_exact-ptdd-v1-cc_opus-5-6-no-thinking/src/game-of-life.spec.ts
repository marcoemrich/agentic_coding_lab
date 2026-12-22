import { describe, expect, it } from "vitest";
import { nextGeneration } from "./game-of-life.js";

type Cell = [number, number];

function sorted(cells: Cell[]): Cell[] {
  return [...cells].sort(([ax, ay], [bx, by]) => ax - bx || ay - by);
}

describe("Game of Life - next generation", () => {
  it("keeps an empty grid empty -- []", () => {
    expect(nextGeneration([])).toEqual([]);
  });

  it("kills a single cell -- [(0,0)] becomes []", () => {
    expect(nextGeneration([[0, 0]])).toEqual([]);
  });

  it("underpopulation: kills live cells with 1 neighbor -- [(0,1), (1,1)] becomes []", () => {
    expect(nextGeneration([[0, 1], [1, 1]])).toEqual([]);
  });

  it("survival: keeps a live cell with 2 neighbors -- diagonal of three becomes [(1,1)]", () => {
    expect(nextGeneration([[0, 0], [1, 1], [2, 2]])).toEqual([[1, 1]]);
  });

  it("survival: keeps live cells with 3 neighbors -- block is unchanged", () => {
    const block: Cell[] = [[0, 0], [0, 1], [1, 0], [1, 1]];

    expect(sorted(nextGeneration(block))).toEqual(block);
  });

  it("overpopulation: kills a live cell with 4 neighbors -- (1,1) dies", () => {
    const crowded: Cell[] = [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]];

    expect(nextGeneration(crowded)).not.toContainEqual([1, 1]);
  });

  it("reproduction: revives a dead cell with 3 neighbors -- [(0,2), (1,2), (0,1)] gains (1,1)", () => {
    const corner: Cell[] = [[0, 2], [1, 2], [0, 1]];

    expect(sorted(nextGeneration(corner))).toEqual([[0, 1], [0, 2], [1, 1], [1, 2]]);
  });

  it("rule 2 drawing, by the written rules -- (1,2) survives and (1,1) with 4 neighbors stays dead", () => {
    const drawing: Cell[] = [[0, 2], [1, 2], [2, 2], [1, 0]];

    expect(sorted(nextGeneration(drawing))).toEqual([[0, 1], [1, 2], [1, 3], [2, 1]]);
  });

  it("rule 3 drawing, by the written rules -- crowded (1,1) dies", () => {
    const drawing: Cell[] = [[0, 2], [1, 2], [2, 2], [1, 1], [0, 0], [1, 0], [2, 0]];

    expect(sorted(nextGeneration(drawing))).toEqual([
      [0, 0], [0, 2], [1, -1], [1, 0], [1, 2], [1, 3], [2, 0], [2, 2],
    ]);
  });

  it("blinker turns horizontal -- [(-1,1), (0,1), (1,1)]", () => {
    const vertical: Cell[] = [[0, 0], [0, 1], [0, 2]];

    expect(sorted(nextGeneration(vertical))).toEqual([[-1, 1], [0, 1], [1, 1]]);
  });

  it("blinker returns after two generations -- [(0,0), (0,1), (0,2)]", () => {
    const vertical: Cell[] = [[0, 0], [0, 1], [0, 2]];

    expect(sorted(nextGeneration(nextGeneration(vertical)))).toEqual(vertical);
  });

  it("evolves a pattern entirely in negative coordinates", () => {
    const vertical: Cell[] = [[-5, -5], [-5, -4], [-5, -3]];

    expect(sorted(nextGeneration(vertical))).toEqual([[-6, -4], [-5, -4], [-4, -4]]);
  });

  it("evolves distant patterns independently on the infinite grid", () => {
    const far = 1_000_000;
    const block: Cell[] = [[-far, -far], [-far, 1 - far], [1 - far, -far], [1 - far, 1 - far]];

    expect(sorted(nextGeneration([...block, [far, far]]))).toEqual(block);
  });
});
