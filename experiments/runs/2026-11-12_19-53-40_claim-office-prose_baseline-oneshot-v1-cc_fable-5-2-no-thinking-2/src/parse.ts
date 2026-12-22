import type { ClaimStep, Customer, Damage, Incident, Item, QuoteStep, Scenario, Step } from './model';

export class InputError extends Error {}

type Fields = Record<string, unknown>;

function fail(path: string, expected: string): never {
  throw new InputError(`${path}: expected ${expected}`);
}

function asObject(value: unknown, path: string): Fields {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return fail(path, 'an object');
  }
  return value as Fields;
}

function asArray(value: unknown, path: string): unknown[] {
  return Array.isArray(value) ? value : fail(path, 'an array');
}

function asInteger(value: unknown, path: string): number {
  return typeof value === 'number' && Number.isSafeInteger(value) ? value : fail(path, 'an integer');
}

function asString(value: unknown, path: string): string {
  return typeof value === 'string' ? value : fail(path, 'a string');
}

function asBoolean(value: unknown, path: string): boolean {
  return typeof value === 'boolean' ? value : fail(path, 'a boolean');
}

function optional<T>(value: unknown, path: string, parse: (value: unknown, path: string) => T): T | undefined {
  return value === undefined ? undefined : parse(value, path);
}

function parseItem(value: unknown, path: string): Item {
  const fields = asObject(value, path);
  return {
    type: asString(fields.type, `${path}.type`),
    material: optional(fields.material, `${path}.material`, asString),
    enchantment: optional(fields.enchantment, `${path}.enchantment`, asInteger),
    cursed: optional(fields.cursed, `${path}.cursed`, asBoolean),
  };
}

function parseDamage(value: unknown, path: string): Damage {
  const fields = asObject(value, path);
  const amount = asInteger(fields.amount, `${path}.amount`);
  if (amount < 0) {
    fail(`${path}.amount`, 'a non-negative amount');
  }
  return { itemType: asString(fields.itemType, `${path}.itemType`), amount };
}

function parseIncident(value: unknown, path: string): Incident {
  const fields = asObject(value, path);
  const damagesPath = `${path}.damages`;
  return {
    cause: asString(fields.cause, `${path}.cause`),
    damages: asArray(fields.damages, damagesPath).map((damage, index) =>
      parseDamage(damage, `${damagesPath}[${index}]`),
    ),
  };
}

function parseQuoteStep(fields: Fields, path: string): QuoteStep {
  const itemsPath = `${path}.items`;
  return {
    op: 'quote',
    items: asArray(fields.items, itemsPath).map((item, index) => parseItem(item, `${itemsPath}[${index}]`)),
  };
}

function parseClaimStep(fields: Fields, path: string): ClaimStep {
  return {
    op: 'claim',
    policy: asInteger(fields.policy, `${path}.policy`),
    incident: parseIncident(fields.incident, `${path}.incident`),
  };
}

function parseStep(value: unknown, path: string): Step {
  const fields = asObject(value, path);
  if (fields.op === 'quote') {
    return parseQuoteStep(fields, path);
  }
  if (fields.op === 'claim') {
    return parseClaimStep(fields, path);
  }
  return fail(`${path}.op`, '"quote" or "claim"');
}

function parseCustomer(value: unknown, path: string): Customer {
  const fields = asObject(value, path);
  return { yearsWithMHPCO: asInteger(fields.yearsWithMHPCO, `${path}.yearsWithMHPCO`) };
}

export function parseScenario(value: unknown): Scenario {
  const fields = asObject(value, 'scenario');
  return {
    customer: parseCustomer(fields.customer, 'customer'),
    steps: asArray(fields.steps, 'steps').map((step, index) => parseStep(step, `steps[${index}]`)),
  };
}
