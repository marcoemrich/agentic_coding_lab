import { describe, expect, it } from 'vitest';
import { type Cell, nextGeneration } from './game-of-life';

const sorted = (cells: Cell[]): Cell[] =>
  [...cells].sort(([ax, ay], [bx, by]) => ax - bx || ay - by);

const expectSameCells = (actual: Cell[], expected: Cell[]): void => {
  expect(sorted(actual)).toEqual(sorted(expected));
};

const translate = (cells: Cell[], dx: number, dy: number): Cell[] =>
  cells.map(([x, y]): Cell => [x + dx, y + dy]);

const evolve = (cells: Cell[], generations: number): Cell[] => {
  let current = cells;
  for (let i = 0; i < generations; i++) current = nextGeneration(current);
  return current;
};

describe('nextGeneration', () => {
  describe('empty and trivial worlds', () => {
    it('keeps an empty world empty', () => {
      expect(nextGeneration([])).toEqual([]);
    });

    it('kills a lone cell by underpopulation', () => {
      expect(nextGeneration([[0, 0]])).toEqual([]);
    });

    it('kills both cells of an isolated pair by underpopulation', () => {
      expect(nextGeneration([[0, 0], [1, 0]])).toEqual([]);
    });
  });

  describe('rules for a living cell', () => {
    it('dies with fewer than two live neighbors', () => {
      // centre has one neighbor; the far cell is isolated
      const next = nextGeneration([[0, 0], [1, 0], [10, 10]]);
      expect(next).not.toContainEqual([0, 0]);
      expect(next).not.toContainEqual([10, 10]);
    });

    it('survives with exactly two live neighbors', () => {
      expect(nextGeneration([[-1, 0], [0, 0], [1, 0]])).toContainEqual([0, 0]);
    });

    it('survives with exactly three live neighbors', () => {
      expect(nextGeneration([[0, 0], [-1, 0], [1, 0], [0, 1]])).toContainEqual([0, 0]);
    });

    it('dies with more than three live neighbors', () => {
      const plus: Cell[] = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]];
      expect(nextGeneration(plus)).not.toContainEqual([0, 0]);
    });

    it('dies with all eight neighbors alive', () => {
      const full: Cell[] = [];
      for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) full.push([x, y]);
      expect(nextGeneration(full)).not.toContainEqual([0, 0]);
    });
  });

  describe('rules for a dead cell', () => {
    it('comes alive with exactly three live neighbors', () => {
      expect(nextGeneration([[-1, -1], [1, -1], [0, 1]])).toContainEqual([0, 0]);
    });

    it('stays dead with only two live neighbors', () => {
      expect(nextGeneration([[-1, 0], [1, 0]])).not.toContainEqual([0, 0]);
    });

    it('stays dead with four live neighbors', () => {
      const corners: Cell[] = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      expect(nextGeneration(corners)).not.toContainEqual([0, 0]);
    });
  });

  describe('well-known patterns', () => {
    const block: Cell[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
    const beehive: Cell[] = [[1, 0], [2, 0], [0, 1], [3, 1], [1, 2], [2, 2]];
    const horizontalBlinker: Cell[] = [[-1, 0], [0, 0], [1, 0]];
    const verticalBlinker: Cell[] = [[0, -1], [0, 0], [0, 1]];
    const glider: Cell[] = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];

    it('leaves a block still life unchanged', () => {
      expectSameCells(nextGeneration(block), block);
    });

    it('leaves a beehive still life unchanged', () => {
      expectSameCells(nextGeneration(beehive), beehive);
    });

    it('rotates a horizontal blinker to vertical', () => {
      expectSameCells(nextGeneration(horizontalBlinker), verticalBlinker);
    });

    it('rotates a vertical blinker back to horizontal', () => {
      expectSameCells(nextGeneration(verticalBlinker), horizontalBlinker);
    });

    it('moves a glider one cell diagonally every four generations', () => {
      expectSameCells(evolve(glider, 4), translate(glider, 1, 1));
    });

    it('keeps a glider travelling across many generations', () => {
      expectSameCells(evolve(glider, 40), translate(glider, 10, 10));
    });
  });

  describe('infinite grid', () => {
    it('handles patterns entirely in negative coordinates', () => {
      const blinker: Cell[] = [[-6, -5], [-5, -5], [-4, -5]];
      expectSameCells(nextGeneration(blinker), [[-5, -6], [-5, -5], [-5, -4]]);
    });

    it('handles a blinker straddling the origin', () => {
      expectSameCells(nextGeneration([[0, -1], [0, 0], [0, 1]]), [[-1, 0], [0, 0], [1, 0]]);
    });

    it('lets a glider travel from positive into negative coordinates', () => {
      // A glider flipped on both axes moves up-left by one cell every four generations.
      const upLeftGlider: Cell[] = [[-1, 0], [-2, -1], [0, -2], [-1, -2], [-2, -2]];
      expectSameCells(evolve(upLeftGlider, 20), translate(upLeftGlider, -5, -5));
    });

    it('handles very large coordinates', () => {
      const far = 1_000_000_000;
      const block: Cell[] = [[far, -far], [far + 1, -far], [far, -far + 1], [far + 1, -far + 1]];
      expectSameCells(nextGeneration(block), block);
    });

    it('evolves distant patterns independently', () => {
      const block: Cell[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
      const blinker: Cell[] = [[-1000, 500], [-999, 500], [-998, 500]];
      expectSameCells(nextGeneration([...block, ...blinker]), [
        ...block,
        [-999, 499], [-999, 500], [-999, 501],
      ]);
    });
  });

  describe('function boundary', () => {
    it('returns cells as [x, y] tuples without duplicates', () => {
      const next = nextGeneration([[-1, 0], [0, 0], [1, 0]]);
      const keys = next.map(([x, y]) => `${x},${y}`);
      expect(new Set(keys).size).toBe(next.length);
      for (const cell of next) {
        expect(cell).toHaveLength(2);
        expect(Number.isInteger(cell[0]) && Number.isInteger(cell[1])).toBe(true);
      }
    });

    it('treats duplicate input cells as a single living cell', () => {
      const withDuplicates: Cell[] = [[-1, 0], [0, 0], [0, 0], [1, 0], [1, 0]];
      expectSameCells(nextGeneration(withDuplicates), [[0, -1], [0, 0], [0, 1]]);
    });

    it('does not mutate the input', () => {
      const input: Cell[] = [[0, 0], [1, 0], [2, 0]];
      const snapshot = structuredClone(input);
      nextGeneration(input);
      expect(input).toEqual(snapshot);
    });
  });
});
