export type Cell = [number, number]; // [x, y]

const NEIGHBORS_TO_SURVIVE = 2;
const NEIGHBORS_TO_LIVE = 3;
const NEIGHBOR_OFFSETS = [-1, 0, 1];
const KEY_SEPARATOR = ",";

const toKey = (x: number, y: number): string => `${x}${KEY_SEPARATOR}${y}`;

const toCell = (key: string): Cell => {
  const [x, y] = key.split(KEY_SEPARATOR).map(Number);
  return [x, y];
};

const neighborKeys = ([x, y]: Cell): string[] =>
  NEIGHBOR_OFFSETS.flatMap((dx) =>
    NEIGHBOR_OFFSETS.filter((dy) => dx !== 0 || dy !== 0).map((dy) => toKey(x + dx, y + dy)),
  );

// Only cells adjacent to at least one living cell get an entry.
const countLiveNeighbors = (living: Set<string>): Map<string, number> => {
  const counts = new Map<string, number>();
  for (const key of living) {
    for (const neighbor of neighborKeys(toCell(key))) {
      counts.set(neighbor, (counts.get(neighbor) ?? 0) + 1);
    }
  }
  return counts;
};

const byCoordinates = ([ax, ay]: Cell, [bx, by]: Cell): number => ax - bx || ay - by;

/**
 * Computes the next generation of Conway's Game of Life on an infinite grid.
 * The result contains each living cell exactly once, sorted by x, then y.
 */
export function nextGeneration(cells: Cell[]): Cell[] {
  const living = new Set(cells.map(([x, y]) => toKey(x, y)));
  const survives = (key: string, neighbors: number): boolean =>
    neighbors === NEIGHBORS_TO_LIVE || (neighbors === NEIGHBORS_TO_SURVIVE && living.has(key));

  return [...countLiveNeighbors(living)]
    .filter(([key, neighbors]) => survives(key, neighbors))
    .map(([key]) => toCell(key))
    .sort(byCoordinates);
}
