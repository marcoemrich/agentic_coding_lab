import { describe, expect, it } from 'vitest';
import { nextGeneration } from './game-of-life';

describe('nextGeneration', () => {
  it('empty living cells produce []', () => {
    expect(nextGeneration([])).toEqual([]);
  });
  it('single cell [(0,0)] dies, producing []', () => {
    expect(nextGeneration([[0, 0]])).toEqual([]);
  });
  it('adjacent cells [(0,1),(1,1)] each have one neighbor and produce []', () => {
    expect(nextGeneration([[0, 1], [1, 1]])).toEqual([]);
  });
  it('live cell (0,0) with two live neighbors survives', () => {
    expect(nextGeneration([[-1, 0], [0, 0], [1, 0]])).toContainEqual([0, 0]);
  });
  it('live center (1,1) with three live neighbors survives', () => {
    expect(nextGeneration([[0, 0], [1, 0], [2, 0], [1, 1]])).toContainEqual([1, 1]);
  });
  it('live center (0,0) with four live neighbors dies', () => {
    expect(nextGeneration([[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]))
      .not.toContainEqual([0, 0]);
  });
  it('live center (0,0) with eight live neighbors dies', () => {
    expect(nextGeneration([
      [-1, -1], [0, -1], [1, -1],
      [-1, 0], [0, 0], [1, 0],
      [-1, 1], [0, 1], [1, 1],
    ])).not.toContainEqual([0, 0]);
  });
  it('dead center (1,0) with two live neighbors stays dead', () => {
    expect(nextGeneration([[0, 0], [2, 0]])).not.toContainEqual([1, 0]);
  });
  it('dead center (0,0) with four live neighbors stays dead', () => {
    expect(nextGeneration([[-1, 0], [1, 0], [0, -1], [0, 1]]))
      .not.toContainEqual([0, 0]);
  });
  it('three-cell corner births (1,1), producing a four-cell block', () => {
    expect(nextGeneration([[0, 0], [1, 0], [0, 1]]).sort())
      .toEqual([[0, 0], [0, 1], [1, 0], [1, 1]]);
  });
  it('drawn overpopulation pattern kills center (1,1) with six neighbors', () => {
    expect(nextGeneration([
      [0, 0], [1, 0], [2, 0],
      [1, 1],
      [0, 2], [1, 2], [2, 2],
    ])).not.toContainEqual([1, 1]);
  });
  it('blinker [(0,0),(0,1),(0,2)] becomes [(-1,1),(0,1),(1,1)]', () => {
    expect(nextGeneration([[0, 0], [0, 1], [0, 2]]).sort())
      .toEqual([[-1, 1], [0, 1], [1, 1]]);
  });
  it('blinker returns to [(0,0),(0,1),(0,2)] after two generations', () => {
    expect(nextGeneration(nextGeneration([[0, 0], [0, 1], [0, 2]])).sort())
      .toEqual([[0, 0], [0, 1], [0, 2]]);
  });
  it('block [(0,0),(1,0),(0,1),(1,1)] remains unchanged', () => {
    expect(nextGeneration([[0, 0], [1, 0], [0, 1], [1, 1]]).sort())
      .toEqual([[0, 0], [0, 1], [1, 0], [1, 1]]);
  });
  it('distant blinkers evolve independently beyond +/-1000000 in both axes', () => {
    expect(nextGeneration([
      [1000010, 1000010], [1000010, 1000011], [1000010, 1000012],
      [-1000010, -1000010], [-1000010, -1000011], [-1000010, -1000012],
    ]).sort()).toEqual([
      [1000009, 1000011], [1000010, 1000011], [1000011, 1000011],
      [-1000011, -1000011], [-1000010, -1000011], [-1000009, -1000011],
    ].sort());
  });
});
