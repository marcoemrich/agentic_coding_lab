import type { Item } from './catalog.js';
import type { Damage } from './policy.js';

export type Step =
  | { op: 'quote'; items: Item[] }
  | { op: 'claim'; policy: number; damages: Damage[] };

export interface Scenario {
  yearsWithMHPCO: number;
  steps: Step[];
}

type JsonObject = Record<string, unknown>;

/** Checks the structure of the input; business rules are checked during processing. */
export function parseScenario(input: unknown): Scenario {
  const root = asObject(input, 'scenario');
  return {
    yearsWithMHPCO: asInteger(asObject(root.customer, 'customer').yearsWithMHPCO, 'yearsWithMHPCO'),
    steps: asArray(root.steps, 'steps').map(parseStep),
  };
}

function parseStep(input: unknown): Step {
  const step = asObject(input, 'step');
  if (step.op === 'quote') {
    return { op: 'quote', items: asArray(step.items, 'items').map(parseItem) };
  }
  if (step.op === 'claim') {
    const incident = asObject(step.incident, 'incident');
    return {
      op: 'claim',
      policy: asInteger(step.policy, 'policy'),
      damages: asArray(incident.damages, 'damages').map(parseDamage),
    };
  }
  throw new Error(`unknown operation: ${JSON.stringify(step.op)}`);
}

function parseItem(input: unknown): Item {
  const item = asObject(input, 'item');
  return {
    type: asString(item.type, 'type'),
    material: optional(item.material, 'material', asString),
    enchantment: optional(item.enchantment, 'enchantment', asInteger),
    cursed: optional(item.cursed, 'cursed', asBoolean),
  };
}

function parseDamage(input: unknown): Damage {
  const damage = asObject(input, 'damage');
  return {
    itemType: asString(damage.itemType, 'itemType'),
    amount: asInteger(damage.amount, 'amount'),
  };
}

function optional<T>(value: unknown, name: string, parse: (value: unknown, name: string) => T): T | undefined {
  return value === undefined ? undefined : parse(value, name);
}

function asObject(value: unknown, name: string): JsonObject {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`${name} must be an object`);
  }
  return value as JsonObject;
}

function asArray(value: unknown, name: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`${name} must be an array`);
  return value;
}

function asString(value: unknown, name: string): string {
  if (typeof value !== 'string') throw new Error(`${name} must be a string`);
  return value;
}

function asInteger(value: unknown, name: string): number {
  if (!Number.isSafeInteger(value)) throw new Error(`${name} must be an integer`);
  return value as number;
}

function asBoolean(value: unknown, name: string): boolean {
  if (typeof value !== 'boolean') throw new Error(`${name} must be a boolean`);
  return value;
}
