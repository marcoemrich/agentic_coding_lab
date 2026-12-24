/** Scenario input types and validation of the raw JSON document. */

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
  op: "quote";
  items: Item[];
}

export interface ClaimStep {
  op: "claim";
  policy: number;
  incident: { cause: string; damages: Damage[] };
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Step[];
}

export class InvalidInputError extends Error {}

type Json = Record<string, unknown>;

function object(value: unknown, path: string): Json {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new InvalidInputError(`${path} must be an object`);
  }
  return value as Json;
}

function array(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) throw new InvalidInputError(`${path} must be an array`);
  return value;
}

function integer(value: unknown, path: string): number {
  if (!Number.isSafeInteger(value)) throw new InvalidInputError(`${path} must be an integer`);
  return value as number;
}

function string(value: unknown, path: string): string {
  if (typeof value !== "string") throw new InvalidInputError(`${path} must be a string`);
  return value;
}

function boolean(value: unknown, path: string): boolean {
  if (typeof value !== "boolean") throw new InvalidInputError(`${path} must be a boolean`);
  return value;
}

function optional<T>(
  value: unknown,
  path: string,
  parse: (value: unknown, path: string) => T,
): T | undefined {
  return value === undefined ? undefined : parse(value, path);
}

function parseItem(value: unknown, path: string): Item {
  const raw = object(value, path);
  return {
    type: string(raw.type, `${path}.type`),
    material: optional(raw.material, `${path}.material`, string),
    enchantment: optional(raw.enchantment, `${path}.enchantment`, integer),
    cursed: optional(raw.cursed, `${path}.cursed`, boolean),
  };
}

function parseDamage(value: unknown, path: string): Damage {
  const raw = object(value, path);
  return {
    itemType: string(raw.itemType, `${path}.itemType`),
    amount: integer(raw.amount, `${path}.amount`),
  };
}

function parseClaim(raw: Json, path: string): ClaimStep {
  const incidentPath = `${path}.incident`;
  const incident = object(raw.incident, incidentPath);
  const damagesPath = `${incidentPath}.damages`;
  return {
    op: "claim",
    policy: integer(raw.policy, `${path}.policy`),
    incident: {
      cause: string(incident.cause, `${incidentPath}.cause`),
      damages: array(incident.damages, damagesPath).map((damage, i) =>
        parseDamage(damage, `${damagesPath}[${i}]`),
      ),
    },
  };
}

function parseStep(value: unknown, path: string): Step {
  const raw = object(value, path);
  if (raw.op === "claim") return parseClaim(raw, path);
  if (raw.op !== "quote") throw new InvalidInputError(`${path}.op must be "quote" or "claim"`);
  const itemsPath = `${path}.items`;
  return {
    op: "quote",
    items: array(raw.items, itemsPath).map((item, i) => parseItem(item, `${itemsPath}[${i}]`)),
  };
}

export function parseScenario(value: unknown): Scenario {
  const raw = object(value, "scenario");
  const customer = object(raw.customer, "customer");
  return {
    customer: { yearsWithMHPCO: integer(customer.yearsWithMHPCO, "customer.yearsWithMHPCO") },
    steps: array(raw.steps, "steps").map((step, i) => parseStep(step, `steps[${i}]`)),
  };
}
