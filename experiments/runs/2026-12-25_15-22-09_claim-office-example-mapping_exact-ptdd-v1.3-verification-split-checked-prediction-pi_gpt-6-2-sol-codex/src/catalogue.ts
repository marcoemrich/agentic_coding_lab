export interface Item {
  type: string;
  cursed?: boolean;
  enchantment?: number;
  material?: string;
}

const catalogue = new Map(Object.entries({
  sword: { basePremium: 100, insuranceValue: 1000, component: false },
  amulet: { basePremium: 60, insuranceValue: 600, component: false },
  staff: { basePremium: 80, insuranceValue: 800, component: false },
  potion: { basePremium: 40, insuranceValue: 400, component: false },
  rune: { basePremium: 25, insuranceValue: 250, component: true },
  moonstone: { basePremium: 25, insuranceValue: 250, component: true },
}));

export function catalogueEntry(type: string) {
  const entry = catalogue.get(type);
  if (!entry) throw new Error(`Unknown item type: ${type}`);
  return entry;
}
