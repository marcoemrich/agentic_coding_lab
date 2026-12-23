const COMPONENT = { basePremium: 25, insuranceValue: 250 };
const CATALOGUE: Readonly<Record<string, typeof COMPONENT>> = {
  sword: { basePremium: 100, insuranceValue: 1000 },
  amulet: { basePremium: 60, insuranceValue: 600 },
  staff: { basePremium: 80, insuranceValue: 800 },
  potion: { basePremium: 40, insuranceValue: 400 },
  rune: COMPONENT,
  moonstone: COMPONENT,
};

function catalogueEntry(type: string) {
  if (!Object.hasOwn(CATALOGUE, type)) throw new Error(`Unknown item type: ${type}`);
  return CATALOGUE[type];
}

export function catalogueBasePremium(type: string): number {
  return catalogueEntry(type).basePremium;
}

export function insuranceValue(type: string): number {
  return catalogueEntry(type).insuranceValue;
}
