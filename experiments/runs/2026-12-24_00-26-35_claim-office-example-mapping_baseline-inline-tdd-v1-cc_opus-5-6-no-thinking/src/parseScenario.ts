import type { Damage } from './policy';
import type { Item } from './premium';

export interface QuoteStep {
  readonly op: 'quote';
  readonly items: readonly Item[];
}

export interface ClaimStep {
  readonly op: 'claim';
  readonly policy: number;
  readonly damages: readonly Damage[];
}

export interface Scenario {
  readonly yearsWithMHPCO: number;
  readonly steps: readonly (QuoteStep | ClaimStep)[];
}

type Fields = Record<string, unknown>;

/** Validates untrusted JSON against the input schema. */
export function parseScenario(json: string): Scenario {
  const scenario = asObject(JSON.parse(json), 'scenario');
  const customer = asObject(scenario.customer, 'customer');
  return {
    yearsWithMHPCO: asInteger(customer.yearsWithMHPCO, 'yearsWithMHPCO'),
    steps: asArray(scenario.steps, 'steps').map(parseStep),
  };
}

function parseStep(value: unknown): QuoteStep | ClaimStep {
  const step = asObject(value, 'step');
  if (step.op === 'quote') return { op: 'quote', items: asArray(step.items, 'items').map(parseItem) };
  if (step.op === 'claim') return parseClaim(step);
  throw new Error(`Unknown operation: ${String(step.op)}`);
}

function parseClaim(step: Fields): ClaimStep {
  const incident = asObject(step.incident, 'incident');
  return {
    op: 'claim',
    policy: asInteger(step.policy, 'policy'),
    damages: asArray(incident.damages, 'damages').map(parseDamage),
  };
}

function parseItem(value: unknown): Item {
  const { type, material, enchantment, cursed } = asObject(value, 'item');
  return {
    type: asString(type, 'type'),
    material: optional(asString)(material, 'material'),
    enchantment: optional(asInteger)(enchantment, 'enchantment'),
    cursed: optional(asBoolean)(cursed, 'cursed'),
  };
}

function parseDamage(value: unknown): Damage {
  const { itemType, amount } = asObject(value, 'damage');
  return { itemType: asString(itemType, 'itemType'), amount: asInteger(amount, 'amount') };
}

type Check<T> = (value: unknown, name: string) => T;

function check<T>(description: string, matches: (value: unknown) => boolean): Check<T> {
  return (value, name) => {
    if (!matches(value)) throw new Error(`"${name}" must be ${description}`);
    return value as T;
  };
}

function optional<T>(required: Check<T>): Check<T | undefined> {
  return (value, name) => (value === undefined ? undefined : required(value, name));
}

const asObject = check<Fields>(
  'an object',
  (value) => typeof value === 'object' && value !== null && !Array.isArray(value),
);
const asArray = check<unknown[]>('an array', Array.isArray);
const asInteger = check<number>('an integer', Number.isInteger);
const asString = check<string>('a string', (value) => typeof value === 'string');
const asBoolean = check<boolean>('a boolean', (value) => typeof value === 'boolean');
