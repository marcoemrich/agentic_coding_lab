type Cell = [number, number];

function isNeighbor([x, y]: Cell, [otherX, otherY]: Cell): boolean {
  return Math.abs(otherX - x) <= 1 && Math.abs(otherY - y) <= 1 &&
    (otherX !== x || otherY !== y);
}

function countLiveNeighbors(cell: Cell, livingCells: Cell[]): number {
  return livingCells.filter(otherCell => isNeighbor(cell, otherCell)).length;
}

function survives(liveNeighborCount: number): boolean {
  const minimumSurvivalNeighbors = 2;
  const maximumSurvivalNeighbors = 3;
  return liveNeighborCount >= minimumSurvivalNeighbors && liveNeighborCount <= maximumSurvivalNeighbors;
}

function reproduces(liveNeighborCount: number): boolean {
  const reproductionNeighbors = 3;
  return liveNeighborCount === reproductionNeighbors;
}

function generationCandidates(cells: Cell[]): Cell[] {
  const candidates = new Map<string, Cell>();
  for (const [x, y] of cells) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const cell: Cell = [x + dx, y + dy];
        candidates.set(cell.toString(), cell);
      }
    }
  }
  return [...candidates.values()];
}

function willBeAlive(cell: Cell, livingCells: Cell[]): boolean {
  const neighbors = countLiveNeighbors(cell, livingCells);
  const living = livingCells.some(([x, y]) => x === cell[0] && y === cell[1]);
  return living ? survives(neighbors) : reproduces(neighbors);
}

export function nextGeneration(cells: Cell[]): Cell[] {
  return generationCandidates(cells).filter(cell => willBeAlive(cell, cells));
}
