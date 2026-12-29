import { describe, expect, it } from "vitest";
import { nextGeneration, type Cell } from "./game-of-life";

const sorted = (cells: Cell[]): Cell[] =>
  [...cells].sort(([ax, ay], [bx, by]) => ax - bx || ay - by);

const expectSameCells = (actual: Cell[], expected: Cell[]): void => {
  expect(sorted(actual)).toEqual(sorted(expected));
};

const translate = (cells: Cell[], dx: number, dy: number): Cell[] =>
  cells.map(([x, y]): Cell => [x + dx, y + dy]);

const evolve = (cells: Cell[], generations: number): Cell[] => {
  let current = cells;
  for (let i = 0; i < generations; i++) {
    current = nextGeneration(current);
  }
  return current;
};

describe("nextGeneration", () => {
  describe("empty world", () => {
    it("stays empty", () => {
      expect(nextGeneration([])).toEqual([]);
    });
  });

  describe("underpopulation", () => {
    it("kills a living cell with no live neighbors", () => {
      expect(nextGeneration([[0, 0]])).toEqual([]);
    });

    it("kills living cells with only one live neighbor", () => {
      expect(
        nextGeneration([
          [0, 0],
          [1, 0],
        ]),
      ).toEqual([]);
    });
  });

  describe("survival", () => {
    it("keeps a living cell with two live neighbors alive", () => {
      // Diagonal line: only the middle cell has two neighbors.
      const next = nextGeneration([
        [0, 0],
        [1, 1],
        [2, 2],
      ]);

      expectSameCells(next, [[1, 1]]);
    });

    it("keeps a living cell with three live neighbors alive", () => {
      // Block: every cell has exactly three live neighbors.
      const block: Cell[] = [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ];

      expectSameCells(nextGeneration(block), block);
    });
  });

  describe("overpopulation", () => {
    it("kills a living cell with four live neighbors", () => {
      // Plus shape: the center has four live neighbors.
      const next = nextGeneration([
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]);

      expect(next).not.toContainEqual([0, 0]);
    });

    it("kills a living cell with eight live neighbors", () => {
      const full: Cell[] = [];
      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          full.push([x, y]);
        }
      }

      expectSameCells(nextGeneration(full), [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
        [0, -2],
        [0, 2],
        [-2, 0],
        [2, 0],
      ]);
    });
  });

  describe("reproduction", () => {
    it("brings a dead cell with exactly three live neighbors to life", () => {
      // L-shape: the dead corner completes the block.
      const next = nextGeneration([
        [0, 0],
        [1, 0],
        [0, 1],
      ]);

      expect(next).toContainEqual([1, 1]);
    });

    it("leaves a dead cell with two live neighbors dead", () => {
      const next = nextGeneration([
        [0, 0],
        [2, 0],
      ]);

      expect(next).not.toContainEqual([1, 0]);
    });

    it("leaves a dead cell with four live neighbors dead", () => {
      const next = nextGeneration([
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]);

      expect(next).not.toContainEqual([0, 0]);
    });
  });

  describe("well-known patterns", () => {
    it("oscillates a blinker between horizontal and vertical", () => {
      const horizontal: Cell[] = [
        [-1, 0],
        [0, 0],
        [1, 0],
      ];
      const vertical: Cell[] = [
        [0, -1],
        [0, 0],
        [0, 1],
      ];

      expectSameCells(nextGeneration(horizontal), vertical);
      expectSameCells(nextGeneration(vertical), horizontal);
    });

    it("keeps a beehive stable", () => {
      const beehive: Cell[] = [
        [1, 0],
        [2, 0],
        [0, 1],
        [3, 1],
        [1, 2],
        [2, 2],
      ];

      expectSameCells(nextGeneration(beehive), beehive);
    });

    it("moves a glider diagonally by one cell every four generations", () => {
      const glider: Cell[] = [
        [1, 0],
        [2, 1],
        [0, 2],
        [1, 2],
        [2, 2],
      ];

      expectSameCells(evolve(glider, 4), translate(glider, 1, 1));
    });
  });

  describe("infinite grid", () => {
    it("handles negative coordinates", () => {
      const blinker: Cell[] = [
        [-11, -20],
        [-10, -20],
        [-9, -20],
      ];

      expectSameCells(nextGeneration(blinker), [
        [-10, -21],
        [-10, -20],
        [-10, -19],
      ]);
    });

    it("evolves patterns that straddle the origin", () => {
      const block: Cell[] = [
        [-1, -1],
        [0, -1],
        [-1, 0],
        [0, 0],
      ];

      expectSameCells(nextGeneration(block), block);
    });

    it("handles cells at very large coordinates", () => {
      const far = 1_000_000_000;
      const blinker: Cell[] = [
        [far - 1, -far],
        [far, -far],
        [far + 1, -far],
      ];

      expectSameCells(nextGeneration(blinker), [
        [far, -far - 1],
        [far, -far],
        [far, -far + 1],
      ]);
    });

    it("evolves distant patterns independently", () => {
      const block: Cell[] = [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ];
      const farBlock = translate(block, -500, 700);

      expectSameCells(nextGeneration([...block, ...farBlock]), [
        ...block,
        ...farBlock,
      ]);
    });
  });

  describe("function boundary", () => {
    it("does not mutate the input", () => {
      const cells: Cell[] = [
        [-1, 0],
        [0, 0],
        [1, 0],
      ];
      const snapshot = structuredClone(cells);

      nextGeneration(cells);

      expect(cells).toEqual(snapshot);
    });

    it("treats duplicate input cells as a single living cell", () => {
      // Without deduplication [1, 1] would see three neighbors and be born.
      const next = nextGeneration([
        [0, 0],
        [0, 0],
        [2, 2],
      ]);

      expect(next).toEqual([]);
    });

    it("returns each living cell exactly once", () => {
      const next = nextGeneration([
        [-1, 0],
        [0, 0],
        [1, 0],
      ]);

      const unique = new Set(next.map(([x, y]) => `${x},${y}`));
      expect(unique.size).toBe(next.length);
    });
  });
});
