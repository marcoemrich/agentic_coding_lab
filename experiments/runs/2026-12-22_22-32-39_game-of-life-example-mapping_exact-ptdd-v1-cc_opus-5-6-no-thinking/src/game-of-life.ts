type Cell = [number, number];

const MIN_NEIGHBORS_TO_SURVIVE = 2;
const MAX_NEIGHBORS_TO_SURVIVE = 3;
const NEIGHBORS_TO_REPRODUCE = 3;

export function nextGeneration(cells: Cell[]): Cell[] {
  const survivors = cells.filter((cell) =>
    survives(countLiveNeighbors(cell, cells)),
  );
  const births = deadNeighborsOf(cells).filter((cell) =>
    reproduces(countLiveNeighbors(cell, cells)),
  );
  return [...survivors, ...births];
}

function survives(liveNeighbors: number): boolean {
  return (
    liveNeighbors >= MIN_NEIGHBORS_TO_SURVIVE &&
    liveNeighbors <= MAX_NEIGHBORS_TO_SURVIVE
  );
}

function reproduces(liveNeighbors: number): boolean {
  return liveNeighbors === NEIGHBORS_TO_REPRODUCE;
}

function countLiveNeighbors(cell: Cell, livingCells: Cell[]): number {
  return livingCells.filter((other) => areNeighbors(cell, other)).length;
}

function areNeighbors([x, y]: Cell, [otherX, otherY]: Cell): boolean {
  return Math.max(Math.abs(otherX - x), Math.abs(otherY - y)) === 1;
}

function deadNeighborsOf(livingCells: Cell[]): Cell[] {
  const deadCells = new Map(
    livingCells.flatMap(neighborsOf).map((cell) => [cell.join(), cell]),
  );
  livingCells.forEach((cell) => deadCells.delete(cell.join()));
  return [...deadCells.values()];
}

function neighborsOf([x, y]: Cell): Cell[] {
  const offsets = [-1, 0, 1];
  return offsets
    .flatMap((dx) => offsets.map((dy): Cell => [x + dx, y + dy]))
    .filter((cell) => areNeighbors([x, y], cell));
}
