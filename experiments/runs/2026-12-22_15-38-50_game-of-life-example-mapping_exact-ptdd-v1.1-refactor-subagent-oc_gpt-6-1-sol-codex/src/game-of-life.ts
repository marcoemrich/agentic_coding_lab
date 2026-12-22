type Cell = [number, number];

function areNeighbors([x, y]: Cell, [otherX, otherY]: Cell): boolean {
  return (otherX !== x || otherY !== y) &&
    Math.abs(otherX - x) <= 1 && Math.abs(otherY - y) <= 1;
}

function countLiveNeighbors(cell: Cell, cells: Cell[]): number {
  return cells.filter((otherCell) => areNeighbors(cell, otherCell)).length;
}

function liveCellSurvives(liveNeighbors: number): boolean {
  const minimumSurvivalNeighbors = 2;
  const maximumSurvivalNeighbors = 3;
  return liveNeighbors >= minimumSurvivalNeighbors && liveNeighbors <= maximumSurvivalNeighbors;
}

function reproductionCandidates([x, y]: Cell): Cell[] {
  const candidates: Cell[] = [];
  for (const dx of [-1, 0, 1]) {
    for (const dy of [-1, 0, 1]) {
      candidates.push([x + dx, y + dy]);
    }
  }
  return candidates;
}

function deadCellBecomesAlive(candidate: Cell, cells: Cell[]): boolean {
  const reproductionNeighbors = 3;
  const isAlive = cells.some(([liveX, liveY]) =>
    liveX === candidate[0] && liveY === candidate[1],
  );
  return !isAlive && countLiveNeighbors(candidate, cells) === reproductionNeighbors;
}

function newbornCells(cells: Cell[]): Cell[] {
  const births = new Map<string, Cell>();
  for (const cell of cells) {
    for (const candidate of reproductionCandidates(cell)) {
      if (deadCellBecomesAlive(candidate, cells)) {
        births.set(`${candidate[0]},${candidate[1]}`, candidate);
      }
    }
  }
  return [...births.values()];
}

export function nextGeneration(cells: Cell[]): Cell[] {
  const survivors = cells.filter((cell) => liveCellSurvives(countLiveNeighbors(cell, cells)));
  return [...survivors, ...newbornCells(cells)];
}
