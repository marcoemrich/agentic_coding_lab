import { describe, expect, it } from 'vitest';
import { nextGeneration } from './game-of-life';

type Cell = [number, number];

const sorted = (cells: Cell[]): Cell[] => [...cells].sort(([ax, ay], [bx, by]) => ax - bx || ay - by);

const expectSameCells = (actual: Cell[], expected: Cell[]): void => {
  expect(sorted(actual)).toEqual(sorted(expected));
};

const translate = (cells: Cell[], dx: number, dy: number): Cell[] => cells.map(([x, y]) => [x + dx, y + dy]);

const generations = (cells: Cell[], count: number): Cell[] =>
  Array.from({ length: count }).reduce<Cell[]>((current) => nextGeneration(current), cells);

describe('nextGeneration', () => {
  describe('empty and dying worlds', () => {
    it('keeps an empty world empty', () => {
      expect(nextGeneration([])).toEqual([]);
    });

    it('kills a single living cell without neighbors (underpopulation)', () => {
      expect(nextGeneration([[0, 0]])).toEqual([]);
    });

    it('kills a living cell with only one neighbor (underpopulation)', () => {
      expect(
        nextGeneration([
          [0, 0],
          [1, 0],
        ]),
      ).toEqual([]);
    });

    it('kills two diagonally adjacent cells (underpopulation)', () => {
      expect(
        nextGeneration([
          [0, 0],
          [1, 1],
        ]),
      ).toEqual([]);
    });
  });

  describe('survival', () => {
    it('keeps a living cell with two live neighbors alive', () => {
      const diagonal: Cell[] = [
        [0, 0],
        [1, 1],
        [2, 2],
      ];

      expectSameCells(nextGeneration(diagonal), [[1, 1]]);
    });

    it('keeps a living cell with three live neighbors alive', () => {
      const block: Cell[] = [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ];

      expectSameCells(nextGeneration(block), block);
    });
  });

  describe('overpopulation', () => {
    it('kills a living cell with four live neighbors', () => {
      const plus: Cell[] = [
        [0, 0],
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];

      expect(nextGeneration(plus)).not.toContainEqual([0, 0]);
    });

    it('kills a living cell with eight live neighbors', () => {
      const fullSquare: Cell[] = [
        [-1, -1],
        [0, -1],
        [1, -1],
        [-1, 0],
        [0, 0],
        [1, 0],
        [-1, 1],
        [0, 1],
        [1, 1],
      ];

      expectSameCells(nextGeneration(fullSquare), [
        [0, -2],
        [-1, -1],
        [1, -1],
        [-2, 0],
        [2, 0],
        [-1, 1],
        [1, 1],
        [0, 2],
      ]);
    });
  });

  describe('reproduction', () => {
    it('brings a dead cell with exactly three live neighbors to life', () => {
      const corner: Cell[] = [
        [0, 0],
        [1, 0],
        [0, 1],
      ];

      expect(nextGeneration(corner)).toContainEqual([1, 1]);
    });

    it('leaves a dead cell with two live neighbors dead', () => {
      const pair: Cell[] = [
        [0, 0],
        [2, 0],
      ];

      expect(nextGeneration(pair)).not.toContainEqual([1, 0]);
    });

    it('leaves a dead cell with four live neighbors dead', () => {
      const corners: Cell[] = [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ];

      expect(nextGeneration(corners)).toEqual([]);
    });
  });

  describe('well-known patterns', () => {
    const horizontalBlinker: Cell[] = [
      [-1, 0],
      [0, 0],
      [1, 0],
    ];
    const verticalBlinker: Cell[] = [
      [0, -1],
      [0, 0],
      [0, 1],
    ];
    const glider: Cell[] = [
      [1, 0],
      [2, 1],
      [0, 2],
      [1, 2],
      [2, 2],
    ];

    it('leaves a beehive unchanged (still life)', () => {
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

    it('flips a horizontal blinker to a vertical one', () => {
      expectSameCells(nextGeneration(horizontalBlinker), verticalBlinker);
    });

    it('flips a vertical blinker back to a horizontal one', () => {
      expectSameCells(nextGeneration(verticalBlinker), horizontalBlinker);
    });

    it('advances a glider by one generation', () => {
      expectSameCells(nextGeneration(glider), [
        [0, 1],
        [2, 1],
        [1, 2],
        [2, 2],
        [1, 3],
      ]);
    });

    it('moves a glider one cell diagonally every four generations', () => {
      expectSameCells(generations(glider, 4), translate(glider, 1, 1));
    });
  });

  describe('infinite grid', () => {
    const blinker: Cell[] = [
      [-1, 0],
      [0, 0],
      [1, 0],
    ];
    const flippedBlinker: Cell[] = [
      [0, -1],
      [0, 0],
      [0, 1],
    ];

    it('handles patterns located entirely at negative coordinates', () => {
      expectSameCells(nextGeneration(translate(blinker, -10, -20)), translate(flippedBlinker, -10, -20));
    });

    it('lets a glider travel across the origin into another quadrant', () => {
      const glider: Cell[] = [
        [-2, -3],
        [-1, -2],
        [-3, -1],
        [-2, -1],
        [-1, -1],
      ];

      expectSameCells(generations(glider, 16), translate(glider, 4, 4));
    });

    it('handles coordinates far away from the origin', () => {
      const far = 1_000_000_000;

      expectSameCells(nextGeneration(translate(blinker, far, -far)), translate(flippedBlinker, far, -far));
    });

    it('evolves distant patterns independently of each other', () => {
      const block: Cell[] = [
        [100, 100],
        [101, 100],
        [100, 101],
        [101, 101],
      ];

      expectSameCells(nextGeneration([...blinker, ...block]), [...flippedBlinker, ...block]);
    });
  });

  describe('function boundary', () => {
    it('does not mutate the input', () => {
      const cells: Cell[] = [
        [-1, 0],
        [0, 0],
        [1, 0],
      ];

      nextGeneration(cells);

      expect(cells).toEqual([
        [-1, 0],
        [0, 0],
        [1, 0],
      ]);
    });

    it('does not depend on the order of the input cells', () => {
      const cells: Cell[] = [
        [1, 0],
        [-1, 0],
        [0, 0],
      ];

      expectSameCells(nextGeneration(cells), [
        [0, -1],
        [0, 0],
        [0, 1],
      ]);
    });

    it('counts a cell listed more than once only once', () => {
      const cells: Cell[] = [
        [0, 0],
        [0, 0],
        [1, 0],
        [1, 0],
      ];

      expect(nextGeneration(cells)).toEqual([]);
    });

    it('returns every living cell exactly once', () => {
      const block: Cell[] = [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ];

      expect(nextGeneration(block)).toHaveLength(block.length);
    });

    it('returns the cells sorted by x, then y', () => {
      const block: Cell[] = [
        [1, 1],
        [0, 1],
        [1, 0],
        [0, 0],
      ];

      expect(nextGeneration(block)).toEqual([
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1],
      ]);
    });
  });
});
