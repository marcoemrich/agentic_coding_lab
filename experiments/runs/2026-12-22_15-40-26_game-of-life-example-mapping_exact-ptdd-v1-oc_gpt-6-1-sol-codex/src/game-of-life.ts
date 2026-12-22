type Cell = [number, number];

const MIN_SURVIVAL_NEIGHBORS = 2;
const MAX_SURVIVAL_NEIGHBORS = 3;
const BIRTH_NEIGHBORS = 3;

export function nextGeneration(cells: Cell[]): Cell[] {
  const living = new Map(cells.map(cell => [cell.toString(), cell]));
  const candidates = new Map(living);
  for (const cell of living.values()) {
    for (const neighbor of neighboringCells(cell)) {
      candidates.set(neighbor.toString(), neighbor);
    }
  }
  return [...candidates.values()].filter(cell => {
    const neighbors = countLiveNeighbors(living, cell);
    return living.has(cell.toString()) ? survives(neighbors) : isBorn(neighbors);
  });
}

function survives(neighbors: number): boolean {
  return neighbors >= MIN_SURVIVAL_NEIGHBORS && neighbors <= MAX_SURVIVAL_NEIGHBORS;
}

function isBorn(neighbors: number): boolean {
  return neighbors === BIRTH_NEIGHBORS;
}

function countLiveNeighbors(living: Map<string, Cell>, cell: Cell): number {
  return neighboringCells(cell).filter(neighbor => living.has(neighbor.toString())).length;
}

function neighboringCells([x, y]: Cell): Cell[] {
  const neighbors: Cell[] = [];
  for (const dx of [-1, 0, 1]) {
    for (const dy of [-1, 0, 1]) {
      if (dx !== 0 || dy !== 0) {
        neighbors.push([x + dx, y + dy]);
      }
    }
  }
  return neighbors;
}
