import { InvalidInputError } from "./invalid-input-error.js";

interface CatalogueEntry {
  insuranceValue: number;
  basePremium: number;
}

const COMPONENT: CatalogueEntry = { insuranceValue: 250, basePremium: 25 };

const CATALOGUE: Record<string, CatalogueEntry> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
  rune: COMPONENT,
  moonstone: COMPONENT,
};

export function catalogueEntry(type: string): CatalogueEntry {
  if (!Object.hasOwn(CATALOGUE, type)) throw new InvalidInputError(`unknown item type: ${type}`);
  return CATALOGUE[type];
}

export function isComponent(type: string): boolean {
  return catalogueEntry(type) === COMPONENT;
}
