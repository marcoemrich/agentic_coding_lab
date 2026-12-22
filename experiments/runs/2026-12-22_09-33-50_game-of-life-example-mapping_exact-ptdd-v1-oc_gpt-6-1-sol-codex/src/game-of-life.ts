type Cell = [number, number];

const NEIGHBOR_OFFSETS: Cell[] = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0], [1, 0],
  [-1, 1], [0, 1], [1, 1],
];

export function nextGeneration(cells: Cell[]): Cell[] {
  return candidateCells(cells).filter(cell => {
    const neighbors = liveNeighborCount(cells, cell);
    const isAlive = cells.some(([x, y]) => x === cell[0] && y === cell[1]);
    return isAlive ? survives(neighbors) : reproduces(neighbors);
  });
}

function candidateCells(cells: Cell[]): Cell[] {
  const candidates = cells.flatMap(neighboringCells);
  return [...new Map(candidates.map(cell => [cell.join(","), cell])).values()];
}

function survives(neighbors: number): boolean {
  const minimumSurvivalNeighbors = 2;
  const maximumSurvivalNeighbors = 3;
  return neighbors >= minimumSurvivalNeighbors && neighbors <= maximumSurvivalNeighbors;
}

function reproduces(neighbors: number): boolean {
  const reproductionNeighbors = 3;
  return neighbors === reproductionNeighbors;
}

function liveNeighborCount(cells: Cell[], cell: Cell): number {
  const neighbors = new Set(neighboringCells(cell).map(neighbor => neighbor.join(",")));
  return cells.filter(living => neighbors.has(living.join(","))).length;
}

function neighboringCells([x, y]: Cell): Cell[] {
  return NEIGHBOR_OFFSETS.map<Cell>(([dx, dy]) => [x + dx, y + dy]);
}
