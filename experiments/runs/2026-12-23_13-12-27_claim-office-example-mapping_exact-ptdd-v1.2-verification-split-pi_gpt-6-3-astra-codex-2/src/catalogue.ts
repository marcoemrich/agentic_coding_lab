type Tariff = { base: number, value: number, component?: boolean }
const component = { base: 25, value: 250, component: true }
const catalogue: Record<string, Tariff> = {
  sword: { base: 100, value: 1000 },
  amulet: { base: 60, value: 600 },
  staff: { base: 80, value: 800 },
  potion: { base: 40, value: 400 },
  rune: component,
  moonstone: component,
}

export function tariffFor(type: string) {
  if (!Object.hasOwn(catalogue, type)) throw new Error(`Unknown item: ${type}`)
  return catalogue[type]
}
