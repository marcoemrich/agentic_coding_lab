/** A live cell's position as [x, y]; both axes may be negative. */
export type Cell = [number, number];

const NEIGHBOUR_OFFSETS: Cell[] = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0], [1, 0],
  [-1, 1], [0, 1], [1, 1],
];

const sameCell = ([ax, ay]: Cell, [bx, by]: Cell) => ax === bx && ay === by;

const neighboursOf = ([x, y]: Cell): Cell[] =>
  NEIGHBOUR_OFFSETS.map(([dx, dy]) => [x + dx, y + dy]);

const distinctCells = (cells: Cell[]): Cell[] =>
  cells.filter(
    (cell, index) => cells.findIndex((other) => sameCell(other, cell)) === index,
  );

const rowMajor = ([ax, ay]: Cell, [bx, by]: Cell) => ay - by || ax - bx;

/**
 * Returns the live cells of the generation following `liveCells`.
 *
 * Only live cells are represented, so the board is unbounded in every
 * direction.
 */
export function nextGeneration(liveCells: Cell[]): Cell[] {
  const isLive = (cell: Cell) => liveCells.some((live) => sameCell(live, cell));

  const countLiveNeighbours = (cell: Cell) =>
    neighboursOf(cell).filter(isLive).length;

  const survivors = liveCells.filter((cell) => {
    const liveNeighbours = countLiveNeighbours(cell);
    return liveNeighbours === 2 || liveNeighbours === 3;
  });

  const births = distinctCells(
    liveCells
      .flatMap(neighboursOf)
      .filter((cell) => !isLive(cell) && countLiveNeighbours(cell) === 3),
  );

  return [...survivors, ...births].sort(rowMajor);
}
