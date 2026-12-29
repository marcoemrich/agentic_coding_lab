import { describe, expect, it } from 'vitest';
import { type Cell, nextGeneration } from './game-of-life';

const sorted = (cells: Cell[]): Cell[] =>
  [...cells].sort((a, b) => a[0] - b[0] || a[1] - b[1]);

const translate = (cells: Cell[], dx: number, dy: number): Cell[] =>
  cells.map(([x, y]): Cell => [x + dx, y + dy]);

const evolve = (cells: Cell[], generations: number): Cell[] => {
  let current = cells;
  for (let i = 0; i < generations; i++) {
    current = nextGeneration(current);
  }
  return current;
};

const expectSameCells = (actual: Cell[], expected: Cell[]): void => {
  expect(sorted(actual)).toEqual(sorted(expected));
};

describe('nextGeneration', () => {
  describe('empty and sparse worlds', () => {
    it('returns no cells for an empty world', () => {
      expect(nextGeneration([])).toEqual([]);
    });

    it('kills a lone cell', () => {
      expect(nextGeneration([[0, 0]])).toEqual([]);
    });

    it('kills two adjacent cells', () => {
      expect(nextGeneration([[0, 0], [1, 0]])).toEqual([]);
    });
  });

  describe('underpopulation', () => {
    it('kills a living cell with exactly one live neighbor', () => {
      // Diagonal line of three: the ends have one neighbor, the middle has two.
      const result = nextGeneration([[0, 0], [1, 1], [2, 2]]);
      expectSameCells(result, [[1, 1]]);
    });
  });

  describe('survival', () => {
    it('keeps a living cell with two live neighbors alive', () => {
      const result = nextGeneration([[-1, -1], [0, 0], [1, 1]]);
      expect(result).toContainEqual([0, 0]);
    });

    it('keeps a living cell with three live neighbors alive', () => {
      // [0, 0] has exactly three live neighbors: [1, 0], [0, 1] and [-1, -1].
      const result = nextGeneration([[0, 0], [1, 0], [0, 1], [-1, -1]]);
      expect(result).toContainEqual([0, 0]);
    });
  });

  describe('overpopulation', () => {
    it('kills a living cell with four live neighbors', () => {
      const center: Cell = [0, 0];
      const result = nextGeneration([center, [-1, 0], [1, 0], [0, -1], [0, 1]]);
      expect(result).not.toContainEqual(center);
    });

    it('kills a living cell with eight live neighbors', () => {
      const square: Cell[] = [];
      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          square.push([x, y]);
        }
      }
      expect(nextGeneration(square)).not.toContainEqual([0, 0]);
    });
  });

  describe('reproduction', () => {
    it('brings a dead cell with exactly three live neighbors to life', () => {
      const result = nextGeneration([[0, 0], [1, 0], [0, 1]]);
      expectSameCells(result, [[0, 0], [1, 0], [0, 1], [1, 1]]);
    });

    it('does not bring a dead cell with two live neighbors to life', () => {
      const result = nextGeneration([[-1, 0], [1, 0]]);
      expect(result).not.toContainEqual([0, 0]);
    });

    it('does not bring a dead cell with four live neighbors to life', () => {
      // [0, 0] is dead and surrounded by four living cells.
      const result = nextGeneration([[-1, 0], [1, 0], [0, -1], [0, 1]]);
      expect(result).not.toContainEqual([0, 0]);
    });
  });

  describe('still lifes', () => {
    it('keeps a block unchanged', () => {
      const block: Cell[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
      expectSameCells(nextGeneration(block), block);
    });

    it('keeps a beehive unchanged', () => {
      const beehive: Cell[] = [[1, 0], [2, 0], [0, 1], [3, 1], [1, 2], [2, 2]];
      expectSameCells(nextGeneration(beehive), beehive);
    });
  });

  describe('oscillators', () => {
    const horizontalBlinker: Cell[] = [[-1, 0], [0, 0], [1, 0]];
    const verticalBlinker: Cell[] = [[0, -1], [0, 0], [0, 1]];

    it('flips a horizontal blinker to vertical', () => {
      expectSameCells(nextGeneration(horizontalBlinker), verticalBlinker);
    });

    it('flips a vertical blinker back to horizontal', () => {
      expectSameCells(nextGeneration(verticalBlinker), horizontalBlinker);
    });

    it('returns a toad to its original shape after two generations', () => {
      const toad: Cell[] = [[1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1]];
      const firstGeneration = nextGeneration(toad);
      expect(sorted(firstGeneration)).not.toEqual(sorted(toad));
      expectSameCells(evolve(toad, 2), toad);
    });
  });

  describe('spaceships', () => {
    const glider: Cell[] = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];

    it('moves a glider one cell diagonally every four generations', () => {
      expectSameCells(evolve(glider, 4), translate(glider, 1, 1));
    });

    it('keeps a glider intact while it travels far from the origin', () => {
      expectSameCells(evolve(glider, 40), translate(glider, 10, 10));
    });
  });

  describe('infinite grid', () => {
    it('handles patterns entirely in negative coordinates', () => {
      const blinker: Cell[] = [[-101, -50], [-100, -50], [-99, -50]];
      expectSameCells(nextGeneration(blinker), [[-100, -51], [-100, -50], [-100, -49]]);
    });

    it('handles patterns that straddle the origin', () => {
      const block: Cell[] = [[-1, -1], [0, -1], [-1, 0], [0, 0]];
      expectSameCells(nextGeneration(block), block);
    });

    it('moves a glider across the origin into negative coordinates', () => {
      // A glider heading up-left (towards negative x and y).
      const glider: Cell[] = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 2]];
      expectSameCells(evolve(glider, 8), translate(glider, -2, -2));
    });

    it('handles very large coordinates', () => {
      const offset = 1_000_000_000;
      const blinker = translate([[-1, 0], [0, 0], [1, 0]], offset, -offset);
      const expected = translate([[0, -1], [0, 0], [0, 1]], offset, -offset);
      expectSameCells(nextGeneration(blinker), expected);
    });

    it('treats independent distant patterns independently', () => {
      const block: Cell[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
      const farBlinker: Cell[] = [[-1000, 500], [-999, 500], [-998, 500]];
      expectSameCells(nextGeneration([...block, ...farBlinker]), [
        ...block,
        [-999, 499],
        [-999, 500],
        [-999, 501],
      ]);
    });
  });

  describe('input handling', () => {
    it('treats duplicate input cells as a single living cell', () => {
      const result = nextGeneration([[0, 0], [0, 0], [1, 0], [1, 0], [0, 1]]);
      expectSameCells(result, [[0, 0], [1, 0], [0, 1], [1, 1]]);
    });

    it('treats -0 and 0 as the same coordinate', () => {
      const result = nextGeneration([[-0, 0], [0, -0], [1, 0], [0, 1], [1, 1]]);
      expectSameCells(result, [[0, 0], [1, 0], [0, 1], [1, 1]]);
    });

    it('does not depend on the order of the input cells', () => {
      const glider: Cell[] = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];
      expectSameCells(nextGeneration([...glider].reverse()), nextGeneration(glider));
    });

    it('does not mutate the input', () => {
      const input: Cell[] = [[-1, 0], [0, 0], [1, 0]];
      const snapshot = structuredClone(input);
      const result = nextGeneration(input);
      result.forEach((cell) => {
        cell[0] = 42;
      });
      expect(input).toEqual(snapshot);
    });

    it('returns each living cell exactly once', () => {
      const result = nextGeneration([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]);
      const keys = result.map(([x, y]) => `${x},${y}`);
      expect(new Set(keys).size).toBe(keys.length);
    });

    it('returns cells as [x, y] tuples sorted by x, then y', () => {
      const result = nextGeneration([[2, 2], [1, 2], [0, 2], [2, 1], [1, 0]]);
      expect(result).toEqual([[0, 1], [1, 2], [1, 3], [2, 1], [2, 2]]);
    });
  });
});
