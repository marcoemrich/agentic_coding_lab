export type Cell = [number, number]; // [x, y]

const MIN_NEIGHBORS_TO_SURVIVE = 2;
const MAX_NEIGHBORS_TO_SURVIVE = 3;
const NEIGHBORS_TO_REPRODUCE = 3;

const OFFSETS = [-1, 0, 1];

const NEIGHBOR_OFFSETS: readonly Cell[] = OFFSETS.flatMap((dx) =>
  OFFSETS.map((dy): Cell => [dx, dy]),
).filter(([dx, dy]) => dx !== 0 || dy !== 0);

interface Candidate {
  cell: Cell;
  liveNeighbors: number;
}

// Template literals render -0 as "0", so [-0, 0] and [0, 0] share a key.
const keyOf = ([x, y]: Cell): string => `${x},${y}`;

const compareCells = (a: Cell, b: Cell): number => a[0] - b[0] || a[1] - b[1];

// Only cells adjacent to at least one living cell can be alive next
// generation, so these are the only ones worth considering.
function countLiveNeighbors(living: ReadonlyMap<string, Cell>): Map<string, Candidate> {
  const candidates = new Map<string, Candidate>();
  for (const [x, y] of living.values()) {
    for (const [dx, dy] of NEIGHBOR_OFFSETS) {
      const neighbor: Cell = [x + dx, y + dy];
      const key = keyOf(neighbor);
      const candidate = candidates.get(key);
      if (candidate) {
        candidate.liveNeighbors += 1;
      } else {
        candidates.set(key, { cell: neighbor, liveNeighbors: 1 });
      }
    }
  }
  return candidates;
}

function isAliveInNextGeneration(isAlive: boolean, liveNeighbors: number): boolean {
  if (isAlive) {
    return liveNeighbors >= MIN_NEIGHBORS_TO_SURVIVE && liveNeighbors <= MAX_NEIGHBORS_TO_SURVIVE;
  }
  return liveNeighbors === NEIGHBORS_TO_REPRODUCE;
}

/**
 * Computes the next generation of Conway's Game of Life on an infinite grid.
 *
 * Only living cells are tracked. Duplicate input cells are treated as one, the
 * input is never mutated, and the result is sorted by x, then y.
 */
export function nextGeneration(cells: Cell[]): Cell[] {
  const living = new Map(cells.map((cell): [string, Cell] => [keyOf(cell), cell]));
  const next: Cell[] = [];
  for (const [key, { cell, liveNeighbors }] of countLiveNeighbors(living)) {
    if (isAliveInNextGeneration(living.has(key), liveNeighbors)) {
      next.push(cell);
    }
  }
  return next.sort(compareCells);
}
