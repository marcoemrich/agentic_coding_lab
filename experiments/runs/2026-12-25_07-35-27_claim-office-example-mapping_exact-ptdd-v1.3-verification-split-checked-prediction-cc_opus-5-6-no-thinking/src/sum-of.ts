export function sumOf<T>(elements: T[], amountOf: (element: T) => number): number {
  return elements.reduce((sum, element) => sum + amountOf(element), 0);
}
