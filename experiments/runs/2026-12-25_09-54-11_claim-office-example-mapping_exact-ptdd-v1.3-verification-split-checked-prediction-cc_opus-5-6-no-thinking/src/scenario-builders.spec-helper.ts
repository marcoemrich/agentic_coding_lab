import type { Item } from "./claim-office.js";

export const quote = (...items: Item[]) => ({ op: "quote" as const, items });

export const items = (type: string, count: number): Item[] => Array.from({ length: count }, () => ({ type }));

export const claim = (policy: number, ...damages: [itemType: string, amount: number][]) => ({
  op: "claim" as const,
  policy,
  incident: { cause: "dragon attack", damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});
