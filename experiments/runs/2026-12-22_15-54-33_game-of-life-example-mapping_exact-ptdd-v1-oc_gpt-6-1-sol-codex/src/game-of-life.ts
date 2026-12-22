type Cell = [number, number];

const MIN_SURVIVAL_NEIGHBORS = 2;
const MAX_SURVIVAL_NEIGHBORS = 3;
const REPRODUCTION_NEIGHBORS = 3;

export function nextGeneration(cells: Cell[]): Cell[] {
  const living = new Set(cells.map((cell) => cell.join(",")));
  return [...liveNeighborCounts(cells).values()]
    .filter(({ cell, count }) =>
      isAliveNextGeneration(living.has(cell.join(",")), count),
    )
    .map(({ cell }) => cell);
}

function isAliveNextGeneration(alive: boolean, neighbors: number): boolean {
  return alive ? survives(neighbors) : neighbors === REPRODUCTION_NEIGHBORS;
}

function survives(neighbors: number): boolean {
  return neighbors === MIN_SURVIVAL_NEIGHBORS || neighbors === MAX_SURVIVAL_NEIGHBORS;
}

function liveNeighborCounts(cells: Cell[]): Map<string, { cell: Cell; count: number }> {
  const counts = new Map<string, { cell: Cell; count: number }>();
  for (const cell of cells.flatMap(neighboringCells)) {
    const key = cell.join(",");
    counts.set(key, { cell, count: (counts.get(key)?.count ?? 0) + 1 });
  }
  return counts;
}

function neighboringCells([x, y]: Cell): Cell[] {
  const neighbors: Cell[] = [];
  for (const dx of [-1, 0, 1]) {
    for (const dy of [-1, 0, 1]) {
      if (dx !== 0 || dy !== 0) neighbors.push([x + dx, y + dy]);
    }
  }
  return neighbors;
}
