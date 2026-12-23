const COMPONENT_TYPES = new Set(["rune", "moonstone"]);

export function isComponent(type: string): boolean {
  return COMPONENT_TYPES.has(type);
}
