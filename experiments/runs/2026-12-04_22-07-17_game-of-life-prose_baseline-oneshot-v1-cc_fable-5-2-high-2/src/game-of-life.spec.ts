import { describe, expect, it } from 'vitest';
import { nextGeneration, type Cell } from './game-of-life';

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

describe('nextGeneration', () => {
  describe('empty world', () => {
    it('stays empty', () => {
      expect(nextGeneration([])).toEqual([]);
    });
  });

  describe('underpopulation', () => {
    it('kills a living cell with no live neighbors', () => {
      expect(nextGeneration([[0, 0]])).toEqual([]);
    });

    it('kills a living cell with one live neighbor', () => {
      expect(nextGeneration([[0, 0], [1, 0]])).toEqual([]);
    });
  });

  describe('survival', () => {
    it('keeps a living cell with two live neighbors', () => {
      const next = nextGeneration([[0, 0], [1, 1], [2, 2]]);

      expectSameCells(next, [[1, 1]]);
    });

    it('keeps a living cell with three live neighbors', () => {
      const next = nextGeneration([[0, 0], [1, 0], [0, 1], [1, 1]]);

      expect(next).toContainEqual([0, 0]);
    });
  });

  describe('overpopulation', () => {
    it('kills a living cell with four live neighbors', () => {
      const next = nextGeneration([[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]);

      expect(next).not.toContainEqual([0, 0]);
    });

    it('kills a living cell with eight live neighbors', () => {
      const fullBlock: Cell[] = [
        [-1, -1], [0, -1], [1, -1],
        [-1, 0], [0, 0], [1, 0],
        [-1, 1], [0, 1], [1, 1],
      ];

      expect(nextGeneration(fullBlock)).not.toContainEqual([0, 0]);
    });
  });

  describe('reproduction', () => {
    it('brings a dead cell with exactly three live neighbors to life', () => {
      const next = nextGeneration([[0, 0], [1, 0], [0, 1]]);

      expect(next).toContainEqual([1, 1]);
    });

    it('leaves a dead cell with two live neighbors dead', () => {
      const next = nextGeneration([[0, 0], [2, 0]]);

      expect(next).not.toContainEqual([1, 0]);
    });

    it('leaves a dead cell with four live neighbors dead', () => {
      const next = nextGeneration([[-1, 0], [1, 0], [0, -1], [0, 1]]);

      expect(next).not.toContainEqual([0, 0]);
    });
  });

  describe('well-known patterns', () => {
    const block: Cell[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
    const horizontalBlinker: Cell[] = [[-1, 0], [0, 0], [1, 0]];
    const verticalBlinker: Cell[] = [[0, -1], [0, 0], [0, 1]];
    const glider: Cell[] = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];

    it('keeps a block still', () => {
      expectSameCells(nextGeneration(block), block);
    });

    it('keeps a beehive still', () => {
      const beehive: Cell[] = [[1, 0], [2, 0], [0, 1], [3, 1], [1, 2], [2, 2]];

      expectSameCells(nextGeneration(beehive), beehive);
    });

    it('flips a horizontal blinker to vertical', () => {
      expectSameCells(nextGeneration(horizontalBlinker), verticalBlinker);
    });

    it('flips a vertical blinker back to horizontal', () => {
      expectSameCells(nextGeneration(verticalBlinker), horizontalBlinker);
    });

    it('advances a glider by one step', () => {
      expectSameCells(nextGeneration(glider), [[0, 1], [2, 1], [1, 2], [2, 2], [1, 3]]);
    });

    it('moves a glider diagonally by one cell every four generations', () => {
      expectSameCells(evolve(glider, 4), translate(glider, 1, 1));
    });
  });

  describe('infinite grid', () => {
    const blinker: Cell[] = [[-1, 0], [0, 0], [1, 0]];

    it('handles negative coordinates', () => {
      const next = nextGeneration(translate(blinker, -10, -20));

      expectSameCells(next, [[-10, -21], [-10, -20], [-10, -19]]);
    });

    it('evolves patterns that straddle the origin', () => {
      const block: Cell[] = [[-1, -1], [0, -1], [-1, 0], [0, 0]];

      expectSameCells(nextGeneration(block), block);
    });

    it('handles very large coordinates without allocating the plane', () => {
      const far = 1_000_000_000;

      expectSameCells(
        nextGeneration(translate(blinker, far, -far)),
        [[far, -far - 1], [far, -far], [far, -far + 1]],
      );
    });

    it('evolves distant patterns independently', () => {
      const block: Cell[] = [[100, 100], [101, 100], [100, 101], [101, 101]];

      expectSameCells(
        nextGeneration([...blinker, ...block]),
        [[0, -1], [0, 0], [0, 1], ...block],
      );
    });

    it('lets a glider travel into ever more negative coordinates', () => {
      const glider: Cell[] = [[-1, 0], [-2, -1], [0, -2], [-1, -2], [-2, -2]];

      expectSameCells(evolve(glider, 40), translate(glider, -10, -10));
    });
  });

  describe('function boundary', () => {
    it('does not mutate the input', () => {
      const cells: Cell[] = [[-1, 0], [0, 0], [1, 0]];

      nextGeneration(cells);

      expect(cells).toEqual([[-1, 0], [0, 0], [1, 0]]);
    });

    it('returns each living cell exactly once', () => {
      const next = nextGeneration([[0, 0], [1, 0], [0, 1], [1, 1]]);

      expect(new Set(next.map(([x, y]) => `${x},${y}`)).size).toBe(next.length);
    });

    it('treats duplicated input cells as a single living cell', () => {
      const next = nextGeneration([[0, 0], [0, 0], [1, 0], [0, 1]]);

      expectSameCells(next, [[0, 0], [1, 0], [0, 1], [1, 1]]);
    });

    it('does not depend on the order of the input', () => {
      const next = nextGeneration([[1, 0], [-1, 0], [0, 0]]);

      expectSameCells(next, [[0, -1], [0, 0], [0, 1]]);
    });
  });
});
