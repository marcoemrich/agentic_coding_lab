type Cell = [number, number];

const MIN_SURVIVAL_NEIGHBORS = 2;
const MAX_SURVIVAL_NEIGHBORS = 3;
const REPRODUCTION_NEIGHBORS = 3;

export function nextGeneration(cells: Cell[]): Cell[] {
  return candidateCells(cells).filter(cell => {
    const neighbors = countLiveNeighbors(cell, cells);
    const alive = cells.some(([x, y]) => x === cell[0] && y === cell[1]);
    return livesNextGeneration(alive, neighbors);
  });
}

function livesNextGeneration(alive: boolean, liveNeighbors: number): boolean {
  return alive ? survives(liveNeighbors) : reproduces(liveNeighbors);
}

function candidateCells(cells: Cell[]): Cell[] {
  const candidates = new Map<string, Cell>();
  for (const [x, y] of cells) {
    for (const dx of [-1, 0, 1]) {
      for (const dy of [-1, 0, 1]) {
        const cell: Cell = [x + dx, y + dy];
        candidates.set(cell.join(","), cell);
      }
    }
  }
  return [...candidates.values()];
}

function survives(liveNeighbors: number): boolean {
  return liveNeighbors >= MIN_SURVIVAL_NEIGHBORS && liveNeighbors <= MAX_SURVIVAL_NEIGHBORS;
}

function reproduces(liveNeighbors: number): boolean {
  return liveNeighbors === REPRODUCTION_NEIGHBORS;
}

function countLiveNeighbors(cell: Cell, cells: Cell[]): number {
  return cells.filter(neighbor => isNeighbor(cell, neighbor)).length;
}

function isNeighbor([x, y]: Cell, [neighborX, neighborY]: Cell): boolean {
  return Math.abs(neighborX - x) <= 1 &&
    Math.abs(neighborY - y) <= 1 &&
    (neighborX !== x || neighborY !== y);
}
