type Cell = [number, number];

function countLiveNeighbors([x, y]: Cell, cells: Cell[]): number {
  return cells.filter(([otherX, otherY]) =>
    Math.abs(otherX - x) <= 1 && Math.abs(otherY - y) <= 1 &&
    (otherX !== x || otherY !== y)
  ).length;
}

function survives(liveNeighbors: number): boolean {
  const minimumSurvivalNeighbors = 2;
  const maximumSurvivalNeighbors = 3;
  return liveNeighbors === minimumSurvivalNeighbors || liveNeighbors === maximumSurvivalNeighbors;
}

function isBorn(liveNeighbors: number): boolean {
  const birthNeighbors = 3;
  return liveNeighbors === birthNeighbors;
}

function generationCandidates(cells: Cell[]): Cell[] {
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

export function nextGeneration(cells: Cell[]): Cell[] {
  return generationCandidates(cells).filter((cell) => {
    const neighbors = countLiveNeighbors(cell, cells);
    const isAlive = cells.some(([x, y]) => x === cell[0] && y === cell[1]);
    return isAlive ? survives(neighbors) : isBorn(neighbors);
  });
}
