const mainItems = {
  sword: { price: 100, value: 1000 },
  amulet: { price: 60, value: 600 },
  staff: { price: 80, value: 800 },
  potion: { price: 40, value: 400 }
}
const components = new Set(['rune', 'moonstone'])
const component = { price: 25, value: 250 }

export function listing(type: string) {
  if (components.has(type)) return { ...component, component: true }
  if (!Object.hasOwn(mainItems, type)) throw new Error(`Unknown item: ${type}`)
  return { ...mainItems[type as keyof typeof mainItems], component: false }
}
