import { termsFor } from './catalog';

export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  damages: Damage[];
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  yearsWithMHPCO: number;
  steps: Step[];
}

type Fields = Record<string, unknown>;

function object(value: unknown, path: string): Fields {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`${path} must be an object`);
  }
  return value as Fields;
}

function array(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`${path} must be an array`);
  return value;
}

function integer(value: unknown, path: string): number {
  if (!Number.isSafeInteger(value)) throw new Error(`${path} must be an integer`);
  return value as number;
}

function string(value: unknown, path: string): string {
  if (typeof value !== 'string') throw new Error(`${path} must be a string`);
  return value;
}

function boolean(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') throw new Error(`${path} must be a boolean`);
  return value;
}

function optional<T>(
  parse: (value: unknown, path: string) => T,
  value: unknown,
  path: string,
): T | undefined {
  return value === undefined ? undefined : parse(value, path);
}

function parseItem(value: unknown, path: string): Item {
  const fields = object(value, path);
  const type = string(fields.type, `${path}.type`);
  termsFor(type); // rejects unknown types
  return {
    type,
    material: optional(string, fields.material, `${path}.material`),
    enchantment: optional(integer, fields.enchantment, `${path}.enchantment`),
    cursed: optional(boolean, fields.cursed, `${path}.cursed`),
  };
}

function parseDamage(value: unknown, path: string): Damage {
  const fields = object(value, path);
  const itemType = string(fields.itemType, `${path}.itemType`);
  termsFor(itemType); // rejects unknown types
  const amount = integer(fields.amount, `${path}.amount`);
  if (amount < 0) throw new Error(`${path}.amount must not be negative`);
  return { itemType, amount };
}

function parseClaim(fields: Fields, path: string): ClaimStep {
  const incidentPath = `${path}.incident`;
  const incident = object(fields.incident, incidentPath);
  string(incident.cause, `${incidentPath}.cause`);
  const damagesPath = `${incidentPath}.damages`;
  return {
    op: 'claim',
    policy: integer(fields.policy, `${path}.policy`),
    damages: array(incident.damages, damagesPath).map((damage, i) =>
      parseDamage(damage, `${damagesPath}[${i}]`),
    ),
  };
}

function parseStep(value: unknown, path: string): Step {
  const fields = object(value, path);
  if (fields.op === 'claim') return parseClaim(fields, path);
  if (fields.op !== 'quote') throw new Error(`${path}.op must be "quote" or "claim"`);
  const itemsPath = `${path}.items`;
  return {
    op: 'quote',
    items: array(fields.items, itemsPath).map((item, i) => parseItem(item, `${itemsPath}[${i}]`)),
  };
}

export function parseScenario(value: unknown): Scenario {
  const fields = object(value, 'scenario');
  const customer = object(fields.customer, 'customer');
  return {
    yearsWithMHPCO: integer(customer.yearsWithMHPCO, 'customer.yearsWithMHPCO'),
    steps: array(fields.steps, 'steps').map((step, i) => parseStep(step, `steps[${i}]`)),
  };
}
