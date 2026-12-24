import { isItemType, type ItemType } from "./catalog";

export interface Item {
  type: ItemType;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Damage {
  itemType: ItemType;
  amount: number;
}

export interface QuoteStep {
  op: "quote";
  items: Item[];
}

export interface ClaimStep {
  op: "claim";
  policy: number;
  damages: Damage[];
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  yearsWithMHPCO: number;
  steps: Step[];
}

export class InvalidInputError extends Error {}

type JsonObject = Record<string, unknown>;

const asObject = (value: unknown, path: string): JsonObject => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new InvalidInputError(`${path} must be an object`);
  }
  return value as JsonObject;
};

const asArray = (value: unknown, path: string): unknown[] => {
  if (!Array.isArray(value)) throw new InvalidInputError(`${path} must be an array`);
  return value;
};

const asInteger = (value: unknown, path: string): number => {
  if (!Number.isSafeInteger(value)) throw new InvalidInputError(`${path} must be an integer`);
  return value as number;
};

const asString = (value: unknown, path: string): string => {
  if (typeof value !== "string") throw new InvalidInputError(`${path} must be a string`);
  return value;
};

const asBoolean = (value: unknown, path: string): boolean => {
  if (typeof value !== "boolean") throw new InvalidInputError(`${path} must be a boolean`);
  return value;
};

const asItemType = (value: unknown, path: string): ItemType => {
  const type = asString(value, path);
  if (!isItemType(type)) throw new InvalidInputError(`${path}: unknown item type "${type}"`);
  return type;
};

const optional = <T>(
  value: unknown,
  path: string,
  parse: (value: unknown, path: string) => T,
): T | undefined => (value === undefined ? undefined : parse(value, path));

const parseItem = (value: unknown, path: string): Item => {
  const item = asObject(value, path);
  return {
    type: asItemType(item.type, `${path}.type`),
    material: optional(item.material, `${path}.material`, asString),
    enchantment: optional(item.enchantment, `${path}.enchantment`, asInteger),
    cursed: optional(item.cursed, `${path}.cursed`, asBoolean),
  };
};

const parseDamage = (value: unknown, path: string): Damage => {
  const damage = asObject(value, path);
  const amount = asInteger(damage.amount, `${path}.amount`);
  if (amount < 0) throw new InvalidInputError(`${path}.amount must not be negative`);
  return { itemType: asItemType(damage.itemType, `${path}.itemType`), amount };
};

const parseQuote = (step: JsonObject, path: string): QuoteStep => ({
  op: "quote",
  items: asArray(step.items, `${path}.items`).map((item, i) =>
    parseItem(item, `${path}.items[${i}]`),
  ),
});

const parseClaim = (step: JsonObject, path: string): ClaimStep => {
  const incidentPath = `${path}.incident`;
  const incident = asObject(step.incident, incidentPath);
  asString(incident.cause, `${incidentPath}.cause`);
  return {
    op: "claim",
    policy: asInteger(step.policy, `${path}.policy`),
    damages: asArray(incident.damages, `${incidentPath}.damages`).map((damage, i) =>
      parseDamage(damage, `${incidentPath}.damages[${i}]`),
    ),
  };
};

const parseStep = (value: unknown, path: string): Step => {
  const step = asObject(value, path);
  if (step.op === "quote") return parseQuote(step, path);
  if (step.op === "claim") return parseClaim(step, path);
  throw new InvalidInputError(`${path}.op must be "quote" or "claim"`);
};

export const parseScenario = (input: unknown): Scenario => {
  const scenario = asObject(input, "scenario");
  const customer = asObject(scenario.customer, "customer");
  return {
    yearsWithMHPCO: asInteger(customer.yearsWithMHPCO, "customer.yearsWithMHPCO"),
    steps: asArray(scenario.steps, "steps").map((step, i) => parseStep(step, `steps[${i}]`)),
  };
};
