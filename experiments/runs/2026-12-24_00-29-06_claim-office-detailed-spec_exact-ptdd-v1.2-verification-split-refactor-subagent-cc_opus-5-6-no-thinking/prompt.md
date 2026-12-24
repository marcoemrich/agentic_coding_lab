# MHPCO Claim Office Kata

## Setting

You are building the policy management system for the **Most Honorable
Privileged Claims Office for Magical Risks and Cursed Items** (MHPCO),
an old-fashioned insurance institution that covers magical items —
swords, amulets, staves, potions, and components such as runes and
moonstones. The MHPCO is bureaucratic, slightly stingy, and proud of
its venerable traditions.

## Feature

The system supports two operations: **quote** computes the premium for
a list of items a customer wishes to insure, and **claim** processes a
damage report against an existing policy. Every quote creates a policy
that covers exactly the items listed in that quote.

## Specification

### Items

There are exactly six known item types. Four of them are main items,
each with its own insurance value and base premium:

- Sword: 1000 G insurance value, 100 G base premium
- Amulet: 600 G / 60 G
- Staff: 800 G / 80 G
- Potion: 400 G / 40 G

The other two, runes and moonstones, are components. Every component
has an insurance value of 250 G and a base premium of 25 G.

Material, enchantment level and the cursed flag are optional. An item
without a cursed flag is not cursed. An item without an enchantment
level or a material does not meet any condition that refers to the
missing property.

### Building blocks

Three alike components form a building block, which has a base premium
of 60 G in total instead of the sum of the three individual base
premiums.

- Components are alike only if they have the same type. A rune and a
  moonstone are never alike.
- The block price applies to a component type only if the quote contains
  exactly three components of that type. With any other number, larger
  multiples of three included, every component of that type is charged
  its individual base premium. A larger group is never split into blocks
  and remaining single components.
- Each component type is assessed on its own, so a quote can contain one
  block of runes and one block of moonstones.
- The block price affects the premium only. The insurance value of the
  three components is unchanged.

### Premium

The policy base premium is the sum of the base premiums of all items in
the quote, with building blocks at their block price and before any
surcharge or discount.

Two surcharges are item-specific. Each is a percentage of the base
premium of the affected item alone and does not touch the other items in
the quote:

- A cursed item adds a 50 % risk surcharge.
- An item with an enchantment level of 5 or higher adds a 30 % risk
  surcharge.

An item that meets both conditions adds both surcharges.

Three modifiers are policy-wide. Each is a percentage of the policy base
premium:

- Loyalty discount: 20 % off if the customer has been with MHPCO for 2
  years or longer.
- Initial assessment surcharge for a first insurance: 10 % on top. "First
  insurance" refers to the items being insured, not to the customer.
  Every item in a quote counts as insured for the first time, so this
  surcharge applies to every quote, regardless of how long the customer
  has been with MHPCO and how many contracts they already have.
- Follow-up contract discount: 15 % off for every quote after the
  customer's first quote in the scenario. Only earlier quotes in the same
  scenario count as earlier contracts; years with MHPCO do not.

The modifiers are independent of each other, and all that apply are
combined. They are added and subtracted, never compounded: no percentage
is ever taken of an amount that already includes another surcharge or
discount. In particular, the policy-wide modifiers do not take the
item-specific surcharges into account.

The premium is the policy base premium plus all applicable surcharges,
minus all applicable discounts, plus a processing fee of 5 G. The fee is
charged once per quote, after everything else, and is not subject to any
percentage. A quote with an empty item list is valid; its premium
consists of the processing fee only.

### Claims

A claim refers to one policy and lists one or more damages. Each entry in
the list is a separate damage to one insured item of the given type.

The reimbursement for a single damage is determined as follows:

- Damage to an item with an enchantment level of 8 or higher is
  reimbursed at 50 % of the damage amount.
- Damage to an item made of dragon material (material `dragon`) is fully
  reimbursed.
- If both of these clauses apply to an item, the 50 % clause takes
  precedence.
- Damage to an item to which neither clause applies, components included,
  is fully reimbursed.
- A deductible of 100 G is then subtracted. It is subtracted after the
  reimbursement clauses have been applied, and once for every entry in
  the damage list, even if several entries stem from the same incident or
  concern items of the same type.

The payout of the claim is the sum of the reimbursements for all its
damages, limited by the cap remaining on the policy.

### Policy cap

The insurance sum of a policy is the sum of the insurance values of all
items it covers. Several items of the same type each count with their
full insurance value. Surcharges, discounts and block prices have no
influence on the insurance sum.

The cap of a policy is twice its insurance sum. It limits the total of
all payouts over the lifetime of the policy: every payout reduces the
remaining cap, and later claims against the same policy can only draw on
what is left. If a claim exceeds the remaining cap, the remainder is paid
out and the cap is then exhausted. Each policy has its own cap; claims
against one policy do not affect another.

### Rounding

Premiums and payouts are whole G amounts, rounded in the MHPCO's favor:
a premium is rounded up, a payout is rounded down. Only the final premium
of a quote and the final payout of a claim are rounded. All intermediate
amounts keep their fractions.

### Invalid input

The following inputs are invalid:

- a quote that contains an item of an unknown type
- a claim with a damage entry whose item type is unknown or not covered
  by the policy
- a claim that lists more damages of an item type than the policy covers
  items of that type
- a claim with a negative damage amount

Invalid input is never processed partially. The CLI exits with a non-zero
status code, writes an error description to stderr, and writes no
`results` to stdout, not even for the valid steps of the same scenario.

## CLI input/output format

The implementation must be exposed as a command-line executable
`claim-office`. It reads a JSON document from stdin describing a
scenario and writes a JSON document with the corresponding results to
stdout.

A scenario is a JSON object with a `customer` object and a `steps`
array. The `customer` describes the single customer for the whole
scenario. Each step has an `op` field (`"quote"` or `"claim"`) and the
operation-specific input fields. Steps are processed sequentially;
later `claim` steps refer to a policy created by an earlier `quote`
step via its zero-based step index in a `policy` field.

Stdout receives a JSON object with a `results` array of the same length
and order as the input `steps`. Each result contains:

- For a `quote` step: `premium` (integer, total premium in G).
- For a `claim` step: `payout` (integer, payout in G) and
  `remainingCap` (integer, cap remaining on the policy after this
  claim).

### JSON Schema (normative)

The field names below are **binding**. Your implementation must use
exactly these names; do not rename or restructure them.

**Input (stdin):**

```json
{
  "type": "object",
  "required": ["customer", "steps"],
  "properties": {
    "customer": {
      "type": "object",
      "required": ["yearsWithMHPCO"],
      "properties": {
        "yearsWithMHPCO": { "type": "integer" }
      }
    },
    "steps": {
      "type": "array",
      "items": {
        "oneOf": [
          {
            "description": "Quote step",
            "required": ["op", "items"],
            "properties": {
              "op": { "const": "quote" },
              "items": {
                "type": "array",
                "items": {
                  "type": "object",
                  "required": ["type"],
                  "properties": {
                    "type":        { "type": "string", "description": "sword | amulet | staff | potion | rune | moonstone" },
                    "material":    { "type": "string" },
                    "enchantment": { "type": "integer" },
                    "cursed":      { "type": "boolean" }
                  }
                }
              }
            }
          },
          {
            "description": "Claim step",
            "required": ["op", "policy", "incident"],
            "properties": {
              "op":     { "const": "claim" },
              "policy": { "type": "integer", "description": "zero-based index of the quote step that created the policy" },
              "incident": {
                "type": "object",
                "required": ["cause", "damages"],
                "properties": {
                  "cause": { "type": "string" },
                  "damages": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "required": ["itemType", "amount"],
                      "properties": {
                        "itemType": { "type": "string" },
                        "amount":   { "type": "integer" }
                      }
                    }
                  }
                }
              }
            }
          }
        ]
      }
    }
  }
}
```

**Output (stdout):**

```json
{
  "type": "object",
  "required": ["results"],
  "properties": {
    "results": {
      "type": "array",
      "items": {
        "oneOf": [
          {
            "description": "Quote result",
            "required": ["premium"],
            "properties": {
              "premium": { "type": "integer" }
            }
          },
          {
            "description": "Claim result",
            "required": ["payout", "remainingCap"],
            "properties": {
              "payout":       { "type": "integer" },
              "remainingCap": { "type": "integer" }
            }
          }
        ]
      }
    }
  }
}
```

### Schema example

Stdin:

```json
{
  "customer": {"yearsWithMHPCO": 5},
  "steps": [
    {
      "op": "quote",
      "items": [
        {"type": "amulet", "material": "silver", "enchantment": 2, "cursed": false}
      ]
    },
    {
      "op": "claim",
      "policy": 0,
      "incident": {
        "cause": "fire",
        "damages": [
          {"itemType": "amulet", "amount": 200}
        ]
      }
    }
  ]
}
```

Stdout shape:

```json
{"results": [{"premium": <integer>}, {"payout": <integer>, "remainingCap": <integer>}]}
```

## Expected Output Files

- Source files implementing the logic and the `claim-office` CLI
- Test files
- CLI entry point at `src/cli.ts` (reads JSON from stdin, writes JSON to stdout)

## Constraints

- Use TypeScript for the implementation
- The CLI must read JSON from stdin and write JSON to stdout
- The CLI entry point must be at `src/cli.ts`
- Internal data structures and module organization are free
