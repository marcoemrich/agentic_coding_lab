export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

interface Tariff {
  insuranceValue: number;
  basePremium: number;
}

export const COMPONENT: Tariff = { insuranceValue: 250, basePremium: 25 };

const CATALOGUE = new Map(
  Object.entries<Tariff>({
    sword: { insuranceValue: 1000, basePremium: 100 },
    amulet: { insuranceValue: 600, basePremium: 60 },
    staff: { insuranceValue: 800, basePremium: 80 },
    potion: { insuranceValue: 400, basePremium: 40 },
    rune: COMPONENT,
    moonstone: COMPONENT,
  }),
);

function tariffOf(item: Item): Tariff {
  const tariff = CATALOGUE.get(item.type);
  if (!tariff) {
    throw new Error(`Unknown item type: ${item.type}`);
  }
  return tariff;
}

export function basePremium(item: Item): number {
  return tariffOf(item).basePremium;
}

export function insuranceValue(item: Item): number {
  return tariffOf(item).insuranceValue;
}
