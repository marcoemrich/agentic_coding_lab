export type Cell = [number, number]; // [x, y]

type CellKey = string;

interface NeighborTally {
  cell: Cell;
  count: number;
}

const SURVIVAL_NEIGHBORS = 2;
const REPRODUCTION_NEIGHBORS = 3;

const NEIGHBOR_OFFSETS: readonly Cell[] = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0], [1, 0],
  [-1, 1], [0, 1], [1, 1],
];

function toKey([x, y]: Cell): CellKey {
  return `${x},${y}`;
}

function neighborsOf([x, y]: Cell): Cell[] {
  return NEIGHBOR_OFFSETS.map(([dx, dy]): Cell => [x + dx, y + dy]);
}

/**
 * Counts live neighbors only for cells adjacent to at least one living cell.
 * Every other cell on the infinite plane has zero live neighbors and therefore
 * cannot be alive in the next generation, so it never needs to be visited.
 */
function tallyLiveNeighbors(living: Iterable<Cell>): Map<CellKey, NeighborTally> {
  const tallies = new Map<CellKey, NeighborTally>();
  for (const cell of living) {
    for (const neighbor of neighborsOf(cell)) {
      const key = toKey(neighbor);
      const tally = tallies.get(key) ?? { cell: neighbor, count: 0 };
      tally.count += 1;
      tallies.set(key, tally);
    }
  }
  return tallies;
}

function isAliveNext(isAliveNow: boolean, liveNeighbors: number): boolean {
  if (liveNeighbors === REPRODUCTION_NEIGHBORS) return true;
  return isAliveNow && liveNeighbors === SURVIVAL_NEIGHBORS;
}

export function nextGeneration(cells: Cell[]): Cell[] {
  const living = new Map<CellKey, Cell>(cells.map((cell) => [toKey(cell), cell]));
  const next: Cell[] = [];
  for (const [key, { cell, count }] of tallyLiveNeighbors(living.values())) {
    if (isAliveNext(living.has(key), count)) next.push(cell);
  }
  return next;
}
