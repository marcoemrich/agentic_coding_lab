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

/** Checks an untrusted JSON document against the input schema. */
export function parseScenario(json: string): Scenario {
  const scenario = asObject(JSON.parse(json), 'scenario');
  const customer = asObject(scenario.customer, 'customer');
  return {
    yearsWithMHPCO: asInteger(customer.yearsWithMHPCO, 'yearsWithMHPCO'),
    steps: asArray(scenario.steps, 'steps').map(parseStep),
  };
}

function parseStep(value: unknown): Step {
  const step = asObject(value, 'step');
  switch (step.op) {
    case 'quote':
      return { op: 'quote', items: asArray(step.items, 'items').map(parseItem) };
    case 'claim': {
      const incident = asObject(step.incident, 'incident');
      return {
        op: 'claim',
        policy: asInteger(step.policy, 'policy'),
        damages: asArray(incident.damages, 'damages').map(parseDamage),
      };
    }
    default:
      throw new Error(`Unknown operation: ${String(step.op)}`);
  }
}

function parseItem(value: unknown): Item {
  const item = asObject(value, 'item');
  return {
    type: asString(item.type, 'type'),
    material: optional(item.material, 'material', asString),
    enchantment: optional(item.enchantment, 'enchantment', asInteger),
    cursed: optional(item.cursed, 'cursed', asBoolean),
  };
}

function parseDamage(value: unknown): Damage {
  const damage = asObject(value, 'damage');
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
    throw new Error(`Invalid input: ${name} must be an object`);
  }
  return value as JsonObject;
}

function asArray(value: unknown, name: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new Error(`Invalid input: ${name} must be an array`);
  }
  return value;
}

function asInteger(value: unknown, name: string): number {
  if (!Number.isInteger(value)) {
    throw new Error(`Invalid input: ${name} must be an integer`);
  }
  return value as number;
}

function asString(value: unknown, name: string): string {
  if (typeof value !== 'string') {
    throw new Error(`Invalid input: ${name} must be a string`);
  }
  return value;
}

function asBoolean(value: unknown, name: string): boolean {
  if (typeof value !== 'boolean') {
    throw new Error(`Invalid input: ${name} must be a boolean`);
  }
  return value;
}
