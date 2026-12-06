export type Cell = [number, number]; // [x, y]

const SURVIVAL_MIN_NEIGHBORS = 2;
const REPRODUCTION_NEIGHBORS = 3;

const NEIGHBOR_OFFSETS: readonly Cell[] = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0], [1, 0],
  [-1, 1], [0, 1], [1, 1],
];

const toKey = ([x, y]: Cell): string => `${x},${y}`;

const fromKey = (key: string): Cell => {
  const [x, y] = key.split(",").map(Number);
  return [x, y];
};

const neighborsOf = ([x, y]: Cell): Cell[] =>
  NEIGHBOR_OFFSETS.map(([dx, dy]): Cell => [x + dx, y + dy]);

// Counts live neighbors for every cell adjacent to at least one living cell.
// Cells missing from the result have zero live neighbors.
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

const livesOn = (isAlive: boolean, liveNeighbors: number): boolean =>
  liveNeighbors === REPRODUCTION_NEIGHBORS ||
  (isAlive && liveNeighbors === SURVIVAL_MIN_NEIGHBORS);

export function nextGeneration(cells: Cell[]): Cell[] {
  const living = new Set(cells.map(toKey));
  const next: Cell[] = [];
  for (const [key, liveNeighbors] of countLiveNeighbors(living)) {
    if (livesOn(living.has(key), liveNeighbors)) {
      next.push(fromKey(key));
    }
  }
  return next;
}
