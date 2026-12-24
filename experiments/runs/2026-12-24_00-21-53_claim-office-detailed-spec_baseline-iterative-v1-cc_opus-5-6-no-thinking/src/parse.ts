import { isItemType, type ItemType } from './catalog';
import {
  InvalidInputError,
  type ClaimStep,
  type Damage,
  type Item,
  type QuoteStep,
  type Scenario,
} from './types';

type JsonObject = Record<string, unknown>;

function asObject(value: unknown, path: string): JsonObject {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new InvalidInputError(`${path} must be an object`);
  }
  return value as JsonObject;
}

function asArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) throw new InvalidInputError(`${path} must be an array`);
  return value;
}

function asInteger(value: unknown, path: string): number {
  if (!Number.isSafeInteger(value)) throw new InvalidInputError(`${path} must be an integer`);
  return value as number;
}

function asString(value: unknown, path: string): string {
  if (typeof value !== 'string') throw new InvalidInputError(`${path} must be a string`);
  return value;
}

function asBoolean(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') throw new InvalidInputError(`${path} must be a boolean`);
  return value;
}

function asItemType(value: unknown, path: string): ItemType {
  const type = asString(value, path);
  if (!isItemType(type)) throw new InvalidInputError(`${path}: unknown item type "${type}"`);
  return type;
}

function optional<T>(
  value: unknown,
  path: string,
  parse: (value: unknown, path: string) => T,
): T | undefined {
  return value === undefined ? undefined : parse(value, path);
}

function parseItem(value: unknown, path: string): Item {
  const raw = asObject(value, path);
  return {
    type: asItemType(raw.type, `${path}.type`),
    material: optional(raw.material, `${path}.material`, asString),
    enchantment: optional(raw.enchantment, `${path}.enchantment`, asInteger),
    cursed: optional(raw.cursed, `${path}.cursed`, asBoolean),
  };
}

function parseDamage(value: unknown, path: string): Damage {
  const raw = asObject(value, path);
  const itemType = asItemType(raw.itemType, `${path}.itemType`);
  const amount = asInteger(raw.amount, `${path}.amount`);
  if (amount < 0) throw new InvalidInputError(`${path}.amount must not be negative`);
  return { itemType, amount };
}

function parseQuote(raw: JsonObject, path: string): QuoteStep {
  const items = asArray(raw.items, `${path}.items`);
  return { op: 'quote', items: items.map((item, i) => parseItem(item, `${path}.items[${i}]`)) };
}

function parseClaim(raw: JsonObject, path: string): ClaimStep {
  const incidentPath = `${path}.incident`;
  const incident = asObject(raw.incident, incidentPath);
  asString(incident.cause, `${incidentPath}.cause`);
  const damagesPath = `${incidentPath}.damages`;
  return {
    op: 'claim',
    policy: asInteger(raw.policy, `${path}.policy`),
    damages: asArray(incident.damages, damagesPath).map((damage, i) =>
      parseDamage(damage, `${damagesPath}[${i}]`),
    ),
  };
}

function parseStep(value: unknown, path: string): QuoteStep | ClaimStep {
  const raw = asObject(value, path);
  if (raw.op === 'quote') return parseQuote(raw, path);
  if (raw.op === 'claim') return parseClaim(raw, path);
  throw new InvalidInputError(`${path}.op must be "quote" or "claim"`);
}

export function parseScenario(input: unknown): Scenario {
  const raw = asObject(input, 'scenario');
  const customer = asObject(raw.customer, 'customer');
  return {
    yearsWithMHPCO: asInteger(customer.yearsWithMHPCO, 'customer.yearsWithMHPCO'),
    steps: asArray(raw.steps, 'steps').map((step, i) => parseStep(step, `steps[${i}]`)),
  };
}
