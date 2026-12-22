type Cell = [number, number];

const MIN_SURVIVAL_NEIGHBORS = 2;
const MAX_SURVIVAL_NEIGHBORS = 3;
const BIRTH_NEIGHBORS = 3;

export function nextGeneration(cells: Cell[]): Cell[] {
  const living = new Set(cells.map(cell => cell.join(',')));
  const candidates = new Map<string, Cell>();
  for (const cell of cells) {
    for (const neighbor of neighboringCells(cell)) {
      candidates.set(neighbor.join(','), neighbor);
    }
  }
  return [...candidates.values()].filter(cell => {
    const neighbors = liveNeighborCount(cell, living);
    const isAlive = living.has(cell.join(','));
    return isAlive ? survives(neighbors) : isBorn(neighbors);
  });
}

function survives(neighbors: number): boolean {
  return neighbors >= MIN_SURVIVAL_NEIGHBORS && neighbors <= MAX_SURVIVAL_NEIGHBORS;
}

function isBorn(neighbors: number): boolean {
  return neighbors === BIRTH_NEIGHBORS;
}

function liveNeighborCount(cell: Cell, living: Set<string>): number {
  return neighboringCells(cell).filter(neighbor => living.has(neighbor.join(','))).length;
}

function neighboringCells([x, y]: Cell): Cell[] {
  const neighbors: Cell[] = [];
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      if (dx !== 0 || dy !== 0) {
        neighbors.push([x + dx, y + dy]);
      }
    }
  }
  return neighbors;
}
