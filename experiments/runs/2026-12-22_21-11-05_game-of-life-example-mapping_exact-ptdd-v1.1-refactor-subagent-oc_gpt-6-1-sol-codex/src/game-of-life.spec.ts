import { describe, expect, it } from 'vitest';
import { nextGeneration } from './game-of-life';

describe('nextGeneration', () => {
  it('keeps an empty grid empty: [] -> []', () => {
    expect(nextGeneration([])).toEqual([]);
  });
  it('kills a single cell with zero neighbors: [(0,0)] -> []', () => {
    expect(nextGeneration([[0, 0]])).toEqual([]);
  });
  it('kills the one-neighbor pair: [(0,1),(1,1)] -> []', () => {
    expect(nextGeneration([[0, 1], [1, 1]])).toEqual([]);
  });
  it('keeps a live cell with exactly two neighbors alive', () => {
    expect(nextGeneration([[-1, 0], [0, 0], [1, 0]])).toContainEqual([0, 0]);
  });
  it('keeps a live cell with exactly three neighbors alive', () => {
    expect(nextGeneration([[0, 0], [-1, -1], [0, -1], [1, -1]])).toContainEqual([0, 0]);
  });
  it('kills a live cell with exactly four neighbors', () => {
    expect(nextGeneration([[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]])).not.toContainEqual([0, 0]);
  });
  it('kills a live cell with all eight neighbors', () => {
    expect(nextGeneration([
      [-1, -1], [0, -1], [1, -1],
      [-1, 0], [0, 0], [1, 0],
      [-1, 1], [0, 1], [1, 1],
    ])).not.toContainEqual([0, 0]);
  });
  it('leaves a dead cell dead with 0,1,2,4,5,6,7,8 neighbors', () => {
    const neighbors: [number, number][] = [
      [-1, -1], [0, -1], [1, -1], [-1, 0],
      [1, 0], [-1, 1], [0, 1], [1, 1],
    ];
    for (const count of [0, 1, 2, 4, 5, 6, 7, 8]) {
      expect(nextGeneration(neighbors.slice(0, count))).not.toContainEqual([0, 0]);
    }
  });
  it('births (1,1) from [(0,0),(1,0),(0,1)], producing a block', () => {
    expect(new Set(nextGeneration([[0, 0], [1, 0], [0, 1]]).map(cell => cell.toString())))
      .toEqual(new Set(['0,0', '1,0', '0,1', '1,1']));
  });
  it('applies the rules to the survival diagram: [(0,0),(1,0),(2,0),(1,2)] -> [(1,-1),(1,0),(0,1),(2,1)]', () => {
    expect(new Set(nextGeneration([[0, 0], [1, 0], [2, 0], [1, 2]]).map(cell => cell.toString())))
      .toEqual(new Set(['1,-1', '1,0', '0,1', '2,1']));
  });
  it('applies the rules to the overpopulation diagram: center dies, six survive, two are born', () => {
    expect(new Set(nextGeneration([
      [0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2],
    ]).map(cell => cell.toString())))
      .toEqual(new Set(['0,0', '1,0', '2,0', '0,2', '1,2', '2,2', '1,-1', '1,3']));
  });
  it('rotates blinker [(0,0),(0,1),(0,2)] -> [(-1,1),(0,1),(1,1)]', () => {
    expect(new Set(nextGeneration([[0, 0], [0, 1], [0, 2]]).map(cell => cell.toString())))
      .toEqual(new Set(['-1,1', '0,1', '1,1']));
  });
  it('returns the blinker to [(0,0),(0,1),(0,2)] after two generations', () => {
    const first = nextGeneration([[0, 0], [0, 1], [0, 2]]);
    expect(new Set(nextGeneration(first).map(cell => cell.toString())))
      .toEqual(new Set(['0,0', '0,1', '0,2']));
  });
  it('preserves block [(0,0),(1,0),(0,1),(1,1)] unchanged', () => {
    expect(new Set(nextGeneration([[0, 0], [1, 0], [0, 1], [1, 1]]).map(cell => cell.toString())))
      .toEqual(new Set(['0,0', '1,0', '0,1', '1,1']));
  });
  it('evolves sparse blinkers at large positive and negative x/y without clipping', () => {
    const origins = [
      [1_000_000_000, 1_000_000_000], [-1_000_000_000, 1_000_000_000],
      [1_000_000_000, -1_000_000_000], [-1_000_000_000, -1_000_000_000],
    ];
    const cells = origins.flatMap<[number, number]>(([x, y]) => [[x, y - 1], [x, y], [x, y + 1]]);
    const expected = origins.flatMap(([x, y]) => [`${x - 1},${y}`, `${x},${y}`, `${x + 1},${y}`]);
    const result = nextGeneration(cells);
    expect(result).toHaveLength(12);
    expect(new Set(result.map(cell => cell.toString()))).toEqual(new Set(expected));
  });
});
