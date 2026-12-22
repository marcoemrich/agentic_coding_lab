type Cell = [number, number];

const neighborRadius = 1;

function areNeighbors([x, y]: Cell, [otherX, otherY]: Cell): boolean {
  return Math.abs(otherX - x) <= neighborRadius && Math.abs(otherY - y) <= neighborRadius &&
    (otherX !== x || otherY !== y);
}

function liveCellSurvives(liveNeighborCount: number): boolean {
  const minimumSurvivalNeighbors = 2;
  const maximumSurvivalNeighbors = 3;
  return liveNeighborCount === minimumSurvivalNeighbors ||
    liveNeighborCount === maximumSurvivalNeighbors;
}

function deadCellReproduces(liveNeighborCount: number): boolean {
  const reproductionNeighbors = 3;
  return liveNeighborCount === reproductionNeighbors;
}

function generationCandidates(cells: Cell[]): Cell[] {
  const candidates = new Map<string, Cell>();
  for (const [x, y] of cells) {
    for (let dx = -neighborRadius; dx <= neighborRadius; dx++) {
      for (let dy = -neighborRadius; dy <= neighborRadius; dy++) {
        const cell: Cell = [x + dx, y + dy];
        candidates.set(cell.join(","), cell);
      }
    }
  }
  return [...candidates.values()];
}

function livesInNextGeneration(cell: Cell, cells: Cell[]): boolean {
  const liveNeighborCount = cells.filter((otherCell) => areNeighbors(cell, otherCell)).length;
  const isAlive = cells.some(([x, y]) => x === cell[0] && y === cell[1]);
  return isAlive ? liveCellSurvives(liveNeighborCount) : deadCellReproduces(liveNeighborCount);
}

export function nextGeneration(cells: Cell[]): Cell[] {
  return generationCandidates(cells).filter((cell) => livesInNextGeneration(cell, cells));
}
