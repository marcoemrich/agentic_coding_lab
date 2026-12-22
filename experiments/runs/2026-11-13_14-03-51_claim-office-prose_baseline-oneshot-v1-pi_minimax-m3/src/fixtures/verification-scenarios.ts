/* eslint-disable sonarjs/no-duplicate-string */
import { Scenario } from "../types.js";

/** A verification scenario: the input and the expected output of the office. */
export interface VerificationScenario {
  name: string;
  input: Scenario;
  expected: unknown;
}

/**
 * The verification scenarios of the MHPCO claim office.
 *
 * They cover the building block rule, the modifier scope, the reimbursement
 * clauses, the deductible, the cap, and the integration examples.
 */
export const verificationScenarios: VerificationScenario[] = [
  {
    name: "block of exactly three alike components",
    input: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [{ type: "rune" }, { type: "rune" }, { type: "rune" }],
        },
      ],
    },
    expected: { results: [{ premium: 71 }] },
  },
  {
    name: "four components are no block",
    input: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [{ type: "rune" }, { type: "rune" }, { type: "rune" }, { type: "rune" }],
        },
      ],
    },
    expected: { results: [{ premium: 115 }] },
  },
  {
    name: "alike means the same type",
    input: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [{ type: "rune" }, { type: "rune" }, { type: "moonstone" }],
        },
      ],
    },
    expected: { results: [{ premium: 88 }] },
  },
  {
    name: "deductible per damage event",
    input: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [
            { type: "sword", material: "steel", enchantment: 3, cursed: false },
            { type: "amulet", material: "silver", enchantment: 2, cursed: false },
          ],
        },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "dragon attack",
            damages: [
              { itemType: "sword", amount: 500 },
              { itemType: "amulet", amount: 300 },
            ],
          },
        },
      ],
    },
    expected: { results: [{ premium: 181 }, { payout: 600, remainingCap: 2600 }] },
  },
  {
    name: "high enchantment clause",
    input: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [{ type: "sword", material: "steel", enchantment: 9, cursed: false }],
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fire", damages: [{ itemType: "sword", amount: 1000 }] },
        },
      ],
    },
    expected: { results: [{ premium: 145 }, { payout: 400, remainingCap: 1600 }] },
  },
  {
    name: "dragon material clause",
    input: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [{ type: "sword", material: "dragon", enchantment: 3, cursed: false }],
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fall", damages: [{ itemType: "sword", amount: 800 }] },
        },
      ],
    },
    expected: { results: [{ premium: 115 }, { payout: 700, remainingCap: 1300 }] },
  },
  {
    name: "clause conflict: high enchantment wins",
    input: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [{ type: "sword", material: "dragon", enchantment: 9, cursed: false }],
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "spell mishap", damages: [{ itemType: "sword", amount: 1000 }] },
        },
      ],
    },
    expected: { results: [{ premium: 145 }, { payout: 400, remainingCap: 1600 }] },
  },
  {
    name: "newcomer with a cursed sword",
    input: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [{ type: "sword", material: "steel", enchantment: 3, cursed: true }],
        },
      ],
    },
    expected: { results: [{ premium: 165 }] },
  },
  {
    name: "follow-up contract of a long-standing customer",
    input: {
      customer: { yearsWithMHPCO: 3 },
      steps: [
        {
          op: "quote",
          items: [{ type: "potion", material: "glass", enchantment: 0, cursed: false }],
        },
        {
          op: "quote",
          items: [{ type: "sword", material: "steel", enchantment: 7, cursed: true }],
        },
      ],
    },
    expected: { results: [{ premium: 41 }, { premium: 160 }] },
  },
  {
    name: "cap exhaustion",
    input: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [{ type: "sword", material: "steel", enchantment: 3, cursed: false }],
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "fall", damages: [{ itemType: "sword", amount: 1500 }] },
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "second fall", damages: [{ itemType: "sword", amount: 1500 }] },
        },
      ],
    },
    expected: {
      results: [
        { premium: 115 },
        { payout: 1400, remainingCap: 600 },
        { payout: 600, remainingCap: 0 },
      ],
    },
  },
  {
    name: "multiple items of the same type",
    input: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [
            { type: "sword", material: "steel", enchantment: 3, cursed: false },
            { type: "sword", material: "steel", enchantment: 3, cursed: false },
          ],
        },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "dragon attack",
            damages: [
              { itemType: "sword", amount: 1500 },
              { itemType: "sword", amount: 800 },
            ],
          },
        },
      ],
    },
    expected: { results: [{ premium: 225 }, { payout: 2100, remainingCap: 1900 }] },
  },
  {
    name: "integration: the berserker Garras",
    input: {
      customer: { yearsWithMHPCO: 5 },
      steps: [
        {
          op: "quote",
          items: [
            { type: "sword", material: "steel", enchantment: 5, cursed: true },
            { type: "amulet", material: "silver", enchantment: 2, cursed: false },
            { type: "potion", material: "glass", enchantment: 0, cursed: false },
          ],
        },
        {
          op: "quote",
          items: [{ type: "staff", material: "dragon", enchantment: 7, cursed: false }],
        },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "dragon attack",
            damages: [
              { itemType: "sword", amount: 1500 },
              { itemType: "amulet", amount: 400 },
            ],
          },
        },
        {
          op: "claim",
          policy: 1,
          incident: { cause: "spell mishap", damages: [{ itemType: "staff", amount: 500 }] },
        },
      ],
    },
    expected: {
      results: [
        { premium: 265 },
        { premium: 89 },
        { payout: 1700, remainingCap: 2300 },
        { payout: 400, remainingCap: 1200 },
      ],
    },
  },
  {
    name: "integration: the magus Velorin",
    input: {
      customer: { yearsWithMHPCO: 1 },
      steps: [
        {
          op: "quote",
          items: [
            { type: "staff", material: "oak", enchantment: 5, cursed: false },
            { type: "amulet", material: "silver", enchantment: 6, cursed: false },
            { type: "rune" },
            { type: "rune" },
            { type: "rune" },
          ],
        },
        {
          op: "quote",
          items: [
            { type: "rune" },
            { type: "rune" },
            { type: "rune" },
            { type: "rune" },
            { type: "rune" },
            { type: "rune" },
            { type: "rune" },
          ],
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "library cat", damages: [{ itemType: "staff", amount: 200 }] },
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "spell backfire", damages: [{ itemType: "amulet", amount: 300 }] },
        },
      ],
    },
    expected: {
      results: [
        { premium: 267 },
        { premium: 172 },
        { payout: 100, remainingCap: 4200 },
        { payout: 200, remainingCap: 4000 },
      ],
    },
  },
  {
    name: "integration: the family Steinheim",
    input: {
      customer: { yearsWithMHPCO: 0 },
      steps: [
        {
          op: "quote",
          items: [
            { type: "sword", material: "steel", enchantment: 3, cursed: false },
            { type: "sword", material: "steel", enchantment: 3, cursed: false },
            { type: "sword", material: "steel", enchantment: 3, cursed: false },
            { type: "amulet", material: "silver", enchantment: 0, cursed: false },
          ],
        },
        {
          op: "claim",
          policy: 0,
          incident: {
            cause: "castle fire",
            damages: [
              { itemType: "sword", amount: 1200 },
              { itemType: "sword", amount: 800 },
            ],
          },
        },
      ],
    },
    expected: { results: [{ premium: 401 }, { payout: 1800, remainingCap: 5400 }] },
  },
  {
    name: "integration: the unlucky Tordan",
    input: {
      customer: { yearsWithMHPCO: 4 },
      steps: [
        {
          op: "quote",
          items: [
            { type: "sword", material: "steel", enchantment: 3, cursed: false },
            { type: "potion", material: "glass", enchantment: 0, cursed: false },
          ],
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "stumble on the stairs", damages: [{ itemType: "sword", amount: 800 }] },
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "spilled potion", damages: [{ itemType: "potion", amount: 300 }] },
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "another fall", damages: [{ itemType: "sword", amount: 1500 }] },
        },
        {
          op: "claim",
          policy: 0,
          incident: { cause: "yet another fall", damages: [{ itemType: "sword", amount: 1000 }] },
        },
      ],
    },
    expected: {
      results: [
        { premium: 131 },
        { payout: 700, remainingCap: 2100 },
        { payout: 200, remainingCap: 1900 },
        { payout: 1400, remainingCap: 500 },
        { payout: 500, remainingCap: 0 },
      ],
    },
  },
];
