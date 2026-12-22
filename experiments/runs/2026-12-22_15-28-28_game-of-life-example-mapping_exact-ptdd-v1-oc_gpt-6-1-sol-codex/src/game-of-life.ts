type Cell = [number, number];

const MIN_SURVIVAL_NEIGHBORS = 2;
const MAX_SURVIVAL_NEIGHBORS = 3;
const REPRODUCTION_NEIGHBORS = 3;
const NEIGHBOR_OFFSETS: Cell[] = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0], [1, 0],
  [-1, 1], [0, 1], [1, 1],
];

function countLiveNeighbors(cells: Cell[]): Map<string, { cell: Cell; count: number }> {
  const neighbors = new Map<string, { cell: Cell; count: number }>();
  for (const [x, y] of cells) {
    for (const [dx, dy] of NEIGHBOR_OFFSETS) {
      const cell: Cell = [x + dx, y + dy];
      const key = cell.join(",");
      const count = (neighbors.get(key)?.count ?? 0) + 1;
      neighbors.set(key, { cell, count });
    }
  }
  return neighbors;
}

function survives(neighbors: number): boolean {
  return neighbors >= MIN_SURVIVAL_NEIGHBORS && neighbors <= MAX_SURVIVAL_NEIGHBORS;
}

function livesNextGeneration(alive: boolean, neighbors: number): boolean {
  return alive ? survives(neighbors) : neighbors === REPRODUCTION_NEIGHBORS;
}

export function nextGeneration(cells: Cell[]): Cell[] {
  const living = new Set(cells.map((cell) => cell.join(",")));
  const next: Cell[] = [];
  for (const [key, { cell, count }] of countLiveNeighbors(cells)) {
    if (livesNextGeneration(living.has(key), count)) {
      next.push(cell);
    }
  }
  return next;
}
