import type { ClaimStep, Damage, Item, QuoteStep, Scenario } from './types.js';

type Fields = Record<string, unknown>;

/** Checks untrusted input against the scenario schema, throwing on the first violation. */
export function parseScenario(json: string): Scenario {
  const scenario = asObject(parseJson(json), 'scenario');
  const customer = asObject(scenario.customer, 'customer');
  return {
    customer: { yearsWithMHPCO: asInteger(customer.yearsWithMHPCO, 'yearsWithMHPCO') },
    steps: asArray(scenario.steps, 'steps').map(parseStep),
  };
}

function parseJson(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch (error) {
    throw new Error(`Input is not valid JSON: ${(error as Error).message}`);
  }
}

function parseStep(value: unknown): QuoteStep | ClaimStep {
  const step = asObject(value, 'step');
  switch (step.op) {
    case 'quote':
      return { op: 'quote', items: asArray(step.items, 'items').map(parseItem) };
    case 'claim':
      return {
        op: 'claim',
        policy: asInteger(step.policy, 'policy'),
        incident: { damages: asArray(asObject(step.incident, 'incident').damages, 'damages').map(parseDamage) },
      };
    default:
      throw new Error(`Unknown operation: ${String(step.op)}`);
  }
}

function parseItem(value: unknown): Item {
  const { type, material, enchantment, cursed } = asObject(value, 'item');
  return {
    type: asString(type, 'type'),
    material: optional(material, 'material', asString),
    enchantment: optional(enchantment, 'enchantment', asInteger),
    cursed: optional(cursed, 'cursed', asBoolean),
  };
}

function parseDamage(value: unknown): Damage {
  const { itemType, amount } = asObject(value, 'damage');
  return { itemType: asString(itemType, 'itemType'), amount: asInteger(amount, 'amount') };
}

function optional<T>(value: unknown, name: string, parse: (value: unknown, name: string) => T): T | undefined {
  return value === undefined || value === null ? undefined : parse(value, name);
}

function asObject(value: unknown, name: string): Fields {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`"${name}" must be an object`);
  }
  return value as Fields;
}

function asArray(value: unknown, name: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`"${name}" must be an array`);
  return value;
}

function asString(value: unknown, name: string): string {
  if (typeof value !== 'string') throw new Error(`"${name}" must be a string`);
  return value;
}

function asInteger(value: unknown, name: string): number {
  if (!Number.isSafeInteger(value)) throw new Error(`"${name}" must be an integer`);
  return value as number;
}

function asBoolean(value: unknown, name: string): boolean {
  if (typeof value !== 'boolean') throw new Error(`"${name}" must be a boolean`);
  return value;
}
