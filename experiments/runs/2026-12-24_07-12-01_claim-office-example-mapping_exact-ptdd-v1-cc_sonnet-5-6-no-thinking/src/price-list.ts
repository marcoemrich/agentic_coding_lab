interface PriceListEntry {
  insuranceValue: number;
  basePremium: number;
}

const COMPONENT: PriceListEntry = { insuranceValue: 250, basePremium: 25 };

const CATALOGUE = new Map<string, PriceListEntry>(
  Object.entries({
    sword: { insuranceValue: 1000, basePremium: 100 },
    amulet: { insuranceValue: 600, basePremium: 60 },
    staff: { insuranceValue: 800, basePremium: 80 },
    potion: { insuranceValue: 400, basePremium: 40 },
    rune: COMPONENT,
    moonstone: COMPONENT,
  }),
);

const COMPONENT_TYPES = ["rune", "moonstone"];
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

function entryFor(type: string): PriceListEntry {
  const entry = CATALOGUE.get(type);
  if (entry === undefined) throw new Error(`Unknown item type: ${type}`);
  return entry;
}

export const basePremiumOf = (type: string): number => entryFor(type).basePremium;

export const insuranceValueOf = (type: string): number => entryFor(type).insuranceValue;

function buildingBlockDiscount(types: string[]): number {
  const blocks = COMPONENT_TYPES.filter(
    (component) => types.filter((type) => type === component).length === BLOCK_SIZE,
  );
  return blocks.length * (BLOCK_SIZE * COMPONENT.basePremium - BLOCK_BASE_PREMIUM);
}

export function policyBasePremium(types: string[]): number {
  const listPrice = types.reduce((total, type) => total + basePremiumOf(type), 0);
  return listPrice - buildingBlockDiscount(types);
}
