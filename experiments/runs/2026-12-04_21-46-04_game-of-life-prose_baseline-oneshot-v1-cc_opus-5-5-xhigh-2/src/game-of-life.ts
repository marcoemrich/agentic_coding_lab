export type Cell = [number, number]; // [x, y]

const SURVIVAL_NEIGHBORS = 2;
const BIRTH_NEIGHBORS = 3;
const NEIGHBOR_OFFSETS = [-1, 0, 1];

const toKey = ([x, y]: Cell): string => `${x},${y}`;

function fromKey(key: string): Cell {
  const [x, y] = key.split(",").map(Number);
  return [x, y];
}

function neighborsOf([x, y]: Cell): Cell[] {
  const neighbors: Cell[] = [];
  for (const dx of NEIGHBOR_OFFSETS) {
    for (const dy of NEIGHBOR_OFFSETS) {
      if (dx !== 0 || dy !== 0) neighbors.push([x + dx, y + dy]);
    }
  }
  return neighbors;
}

// Only cells adjacent to a living cell can be alive next generation,
// so counting neighbors of living cells covers every candidate.
function countLiveNeighbors(living: Set<string>): Map<string, number> {
  const counts = new Map<string, number>();
  for (const key of living) {
    for (const neighbor of neighborsOf(fromKey(key))) {
      const neighborKey = toKey(neighbor);
      counts.set(neighborKey, (counts.get(neighborKey) ?? 0) + 1);
    }
  }
  return counts;
}

function survives(isAlive: boolean, liveNeighbors: number): boolean {
  return liveNeighbors === BIRTH_NEIGHBORS || (isAlive && liveNeighbors === SURVIVAL_NEIGHBORS);
}

const byPosition = ([ax, ay]: Cell, [bx, by]: Cell): number => ax - bx || ay - by;

export function nextGeneration(cells: Cell[]): Cell[] {
  const living = new Set(cells.map(toKey));
  const next: Cell[] = [];
  for (const [key, liveNeighbors] of countLiveNeighbors(living)) {
    if (survives(living.has(key), liveNeighbors)) next.push(fromKey(key));
  }
  return next.sort(byPosition);
}
