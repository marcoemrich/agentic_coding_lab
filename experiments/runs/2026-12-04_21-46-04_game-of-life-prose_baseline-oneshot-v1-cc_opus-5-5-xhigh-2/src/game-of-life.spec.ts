import { describe, expect, it } from "vitest";
import { Cell, nextGeneration } from "./game-of-life";

const sorted = (cells: Cell[]): Cell[] =>
  [...cells].sort(([ax, ay], [bx, by]) => ax - bx || ay - by);

const expectSameCells = (actual: Cell[], expected: Cell[]): void => {
  expect(sorted(actual)).toEqual(sorted(expected));
};

const shift = (cells: Cell[], dx: number, dy: number): Cell[] =>
  cells.map(([x, y]) => [x + dx, y + dy]);

const evolve = (cells: Cell[], generations: number): Cell[] => {
  let current = cells;
  for (let i = 0; i < generations; i++) current = nextGeneration(current);
  return current;
};

const includes = (cells: Cell[], [x, y]: Cell): boolean =>
  cells.some(([cx, cy]) => cx === x && cy === y);

describe("nextGeneration", () => {
  describe("trivial worlds", () => {
    it("keeps an empty world empty", () => {
      expect(nextGeneration([])).toEqual([]);
    });

    it("kills a lone cell", () => {
      expect(nextGeneration([[0, 0]])).toEqual([]);
    });

    it("kills a pair of adjacent cells", () => {
      expect(nextGeneration([[0, 0], [1, 0]])).toEqual([]);
    });
  });

  describe("underpopulation", () => {
    it("kills a living cell with one live neighbor", () => {
      const next = nextGeneration([[0, 0], [1, 1], [5, 5]]);
      expect(includes(next, [0, 0])).toBe(false);
    });
  });

  describe("survival", () => {
    it("keeps a living cell with two live neighbors alive", () => {
      const next = nextGeneration([[-1, -1], [0, 0], [1, 1]]);
      expect(includes(next, [0, 0])).toBe(true);
    });

    it("keeps a living cell with three live neighbors alive", () => {
      const next = nextGeneration([[0, 0], [-1, 0], [1, 0], [0, 1]]);
      expect(includes(next, [0, 0])).toBe(true);
    });
  });

  describe("overpopulation", () => {
    it("kills a living cell with four live neighbors", () => {
      const next = nextGeneration([[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]]);
      expect(includes(next, [0, 0])).toBe(false);
    });

    it("kills a living cell with eight live neighbors", () => {
      const fullSquare: Cell[] = [];
      for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) fullSquare.push([x, y]);
      expect(includes(nextGeneration(fullSquare), [0, 0])).toBe(false);
    });
  });

  describe("reproduction", () => {
    it("brings a dead cell with exactly three live neighbors to life", () => {
      const next = nextGeneration([[-1, -1], [1, -1], [0, 1]]);
      expect(includes(next, [0, 0])).toBe(true);
    });

    it("keeps a dead cell with two live neighbors dead", () => {
      const next = nextGeneration([[-1, 0], [1, 0]]);
      expect(includes(next, [0, 0])).toBe(false);
    });

    it("keeps a dead cell with four live neighbors dead", () => {
      const next = nextGeneration([[-1, -1], [1, -1], [-1, 1], [1, 1]]);
      expect(includes(next, [0, 0])).toBe(false);
    });
  });

  describe("known patterns", () => {
    const block: Cell[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
    const beehive: Cell[] = [[1, 0], [2, 0], [0, 1], [3, 1], [1, 2], [2, 2]];
    const horizontalBlinker: Cell[] = [[-1, 0], [0, 0], [1, 0]];
    const verticalBlinker: Cell[] = [[0, -1], [0, 0], [0, 1]];
    const glider: Cell[] = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];

    it("leaves a block unchanged", () => {
      expectSameCells(nextGeneration(block), block);
    });

    it("leaves a beehive unchanged", () => {
      expectSameCells(nextGeneration(beehive), beehive);
    });

    it("flips a horizontal blinker to vertical", () => {
      expectSameCells(nextGeneration(horizontalBlinker), verticalBlinker);
    });

    it("flips a vertical blinker back to horizontal", () => {
      expectSameCells(nextGeneration(verticalBlinker), horizontalBlinker);
    });

    it("moves a glider one cell diagonally every four generations", () => {
      expectSameCells(evolve(glider, 4), shift(glider, 1, 1));
    });

    it("keeps a glider moving across the origin into positive coordinates", () => {
      const start = shift(glider, -10, -10);
      expectSameCells(evolve(start, 40), shift(start, 10, 10));
    });
  });

  describe("infinite grid", () => {
    it("handles patterns entirely in negative coordinates", () => {
      const blinker: Cell[] = [[-6, -5], [-5, -5], [-4, -5]];
      expectSameCells(nextGeneration(blinker), [[-5, -6], [-5, -5], [-5, -4]]);
    });

    it("handles patterns straddling the origin", () => {
      const block: Cell[] = [[-1, -1], [0, -1], [-1, 0], [0, 0]];
      expectSameCells(nextGeneration(block), block);
    });

    it("grows cells beyond the bounds of the input", () => {
      const next = nextGeneration([[0, 0], [1, 0], [2, 0]]);
      expect(includes(next, [1, -1])).toBe(true);
      expect(includes(next, [1, 1])).toBe(true);
    });

    it("handles cells at very large coordinates", () => {
      const far = 1_000_000_000;
      const blinker: Cell[] = [[far - 1, -far], [far, -far], [far + 1, -far]];
      expectSameCells(nextGeneration(blinker), [[far, -far - 1], [far, -far], [far, -far + 1]]);
    });

    it("evolves distant patterns independently", () => {
      const block: Cell[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
      const distantBlinker: Cell[] = [[-1000, 500], [-999, 500], [-998, 500]];
      expectSameCells(nextGeneration([...block, ...distantBlinker]), [
        ...block,
        [-999, 499], [-999, 500], [-999, 501],
      ]);
    });
  });

  describe("input handling", () => {
    it("treats duplicate cells as a single living cell", () => {
      const block: Cell[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
      expectSameCells(nextGeneration([...block, [0, 0], [1, 1]]), block);
    });

    it("does not mutate its input", () => {
      const input: Cell[] = [[-1, 0], [0, 0], [1, 0]];
      const snapshot = structuredClone(input);
      nextGeneration(input);
      expect(input).toEqual(snapshot);
    });

    it("returns each living cell exactly once", () => {
      const next = nextGeneration([[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]]);
      const keys = next.map(([x, y]) => `${x},${y}`);
      expect(new Set(keys).size).toBe(keys.length);
    });

    it("treats negative zero as zero", () => {
      const block: Cell[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
      expectSameCells(nextGeneration([[-0, -0], [1, -0], [-0, 1], [1, 1], [0, 0]]), block);
    });

    it("never produces negative zero coordinates", () => {
      const next = nextGeneration([[-1, -0], [-0, -0], [1, -0]]);
      for (const [x, y] of next) {
        expect(Object.is(x, -0)).toBe(false);
        expect(Object.is(y, -0)).toBe(false);
      }
    });
  });
});
