export type Cell = [number, number]; // [x, y]

const SURVIVAL_MIN_NEIGHBORS = 2;
const SURVIVAL_MAX_NEIGHBORS = 3;
const REPRODUCTION_NEIGHBORS = 3;

const NEIGHBOR_OFFSETS: readonly Cell[] = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0], [1, 0],
  [-1, 1], [0, 1], [1, 1],
];

interface Candidate {
  cell: Cell;
  liveNeighbors: number;
}

const keyOf = ([x, y]: Cell): string => `${x},${y}`;

const neighborsOf = ([x, y]: Cell): Cell[] =>
  NEIGHBOR_OFFSETS.map(([dx, dy]): Cell => [x + dx, y + dy]);

function indexByKey(cells: Cell[]): Map<string, Cell> {
  return new Map(cells.map(([x, y]): [string, Cell] => [keyOf([x, y]), [x, y]]));
}

// Only cells adjacent to at least one living cell can be alive next generation,
// so counting outward from the living cells covers every relevant candidate.
function countLiveNeighbors(living: Iterable<Cell>): Map<string, Candidate> {
  const candidates = new Map<string, Candidate>();
  for (const cell of living) {
    for (const neighbor of neighborsOf(cell)) {
      const key = keyOf(neighbor);
      const candidate = candidates.get(key) ?? { cell: neighbor, liveNeighbors: 0 };
      candidate.liveNeighbors += 1;
      candidates.set(key, candidate);
    }
  }
  return candidates;
}

function isAliveNext(isAlive: boolean, liveNeighbors: number): boolean {
  if (isAlive) {
    return liveNeighbors >= SURVIVAL_MIN_NEIGHBORS && liveNeighbors <= SURVIVAL_MAX_NEIGHBORS;
  }
  return liveNeighbors === REPRODUCTION_NEIGHBORS;
}

export function nextGeneration(cells: Cell[]): Cell[] {
  const living = indexByKey(cells);
  const next: Cell[] = [];
  for (const [key, { cell, liveNeighbors }] of countLiveNeighbors(living.values())) {
    if (isAliveNext(living.has(key), liveNeighbors)) {
      next.push(cell);
    }
  }
  return next;
}
