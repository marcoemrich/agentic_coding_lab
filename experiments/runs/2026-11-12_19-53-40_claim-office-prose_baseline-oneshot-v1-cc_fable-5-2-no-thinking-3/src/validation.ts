import { InputError } from './types';
import type { ClaimStep, Customer, Damage, Incident, Item, QuoteStep, Scenario, Step } from './types';

type JsonObject = Record<string, unknown>;

function asObject(value: unknown, path: string): JsonObject {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new InputError(`${path}: expected an object`);
  }
  return value as JsonObject;
}

function asArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new InputError(`${path}: expected an array`);
  }
  return value;
}

function asString(value: unknown, path: string): string {
  if (typeof value !== 'string') {
    throw new InputError(`${path}: expected a string`);
  }
  return value;
}

function asInteger(value: unknown, path: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
    throw new InputError(`${path}: expected an integer`);
  }
  return value;
}

function asNonNegativeInteger(value: unknown, path: string): number {
  const integer = asInteger(value, path);
  if (integer < 0) {
    throw new InputError(`${path}: must not be negative`);
  }
  return integer;
}

function asBoolean(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') {
    throw new InputError(`${path}: expected a boolean`);
  }
  return value;
}

function optional<T>(
  value: unknown,
  path: string,
  parse: (present: unknown, path: string) => T,
): T | undefined {
  return value === undefined || value === null ? undefined : parse(value, path);
}

/** Item types are matched regardless of case and surrounding whitespace. */
function asItemType(value: unknown, path: string): string {
  const type = asString(value, path).trim().toLowerCase();
  if (type === '') {
    throw new InputError(`${path}: must not be empty`);
  }
  return type;
}

function parseItem(value: unknown, path: string): Item {
  const item = asObject(value, path);
  return {
    type: asItemType(item.type, `${path}.type`),
    material: optional(item.material, `${path}.material`, asString),
    enchantment: optional(item.enchantment, `${path}.enchantment`, asInteger),
    cursed: optional(item.cursed, `${path}.cursed`, asBoolean),
  };
}

function parseDamage(value: unknown, path: string): Damage {
  const damage = asObject(value, path);
  return {
    itemType: asItemType(damage.itemType, `${path}.itemType`),
    amount: asNonNegativeInteger(damage.amount, `${path}.amount`),
  };
}

function parseIncident(value: unknown, path: string): Incident {
  const incident = asObject(value, path);
  const damagesPath = `${path}.damages`;
  return {
    cause: asString(incident.cause, `${path}.cause`),
    damages: asArray(incident.damages, damagesPath).map((damage, index) =>
      parseDamage(damage, `${damagesPath}[${index}]`),
    ),
  };
}

function parseQuoteStep(step: JsonObject, path: string): QuoteStep {
  const itemsPath = `${path}.items`;
  return {
    op: 'quote',
    items: asArray(step.items, itemsPath).map((item, index) =>
      parseItem(item, `${itemsPath}[${index}]`),
    ),
  };
}

function parseClaimStep(step: JsonObject, path: string): ClaimStep {
  return {
    op: 'claim',
    policy: asInteger(step.policy, `${path}.policy`),
    incident: parseIncident(step.incident, `${path}.incident`),
  };
}

function parseStep(value: unknown, path: string): Step {
  const step = asObject(value, path);
  switch (step.op) {
    case 'quote':
      return parseQuoteStep(step, path);
    case 'claim':
      return parseClaimStep(step, path);
    default:
      throw new InputError(`${path}.op: expected "quote" or "claim"`);
  }
}

function parseCustomer(value: unknown): Customer {
  const customer = asObject(value, 'customer');
  return {
    yearsWithMHPCO: asNonNegativeInteger(customer.yearsWithMHPCO, 'customer.yearsWithMHPCO'),
  };
}

/** Checks a decoded JSON document against the scenario schema. */
export function parseScenario(document: unknown): Scenario {
  const scenario = asObject(document, 'scenario');
  return {
    customer: parseCustomer(scenario.customer),
    steps: asArray(scenario.steps, 'steps').map((step, index) =>
      parseStep(step, `steps[${index}]`),
    ),
  };
}

/** Decodes the JSON text of a scenario. */
export function readScenario(text: string): Scenario {
  let document: unknown;
  try {
    document = JSON.parse(text);
  } catch {
    throw new InputError('input is not valid JSON');
  }
  return parseScenario(document);
}
