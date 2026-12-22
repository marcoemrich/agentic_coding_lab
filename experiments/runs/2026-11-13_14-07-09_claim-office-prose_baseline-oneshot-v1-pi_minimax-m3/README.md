# MHPCO Claim Office

Policy management system for the *Most Honorable Privileged Claims Office
for Magical Risks and Cursed Items* — quoting premiums and processing
damage claims for magical items.

## Usage

```bash
claim-office < scenario.json          # or: pnpm exec tsx src/cli.ts < scenario.json
```

The CLI reads a JSON scenario from stdin and writes a JSON result document
to stdout:

```json
{ "results": [ { "premium": 115 }, { "payout": 400, "remainingCap": 1600 } ] }
```

Scenarios that the office refuses (unknown item types, claims for items that
are not covered, negative damage amounts, invalid JSON) produce an error
description on stderr, nothing on stdout and a non-zero exit status.

## Rules

### Base premiums

| Item | Insurance value | Base premium |
| --- | --- | --- |
| Sword | 1000 G | 100 G |
| Amulet | 600 G | 60 G |
| Staff | 800 G | 80 G |
| Potion | 400 G | 40 G |
| Component (rune, moonstone) | 250 G | 25 G |

A building block of exactly 3 alike components (same type) carries the
special base premium of 60 G; any other number of alike components is
priced at 25 G per component.

### Premium modifiers

* Item specific — relative to the base premium of the affected item:
  curse +50 %, enchantment level ≥ 5 +30 %.
* Policy wide — relative to the policy base premium (the sum of all item
  base premiums): loyalty discount −20 % for customers with 2 or more
  years with the MHPCO, initial assessment surcharge +10 % for every quote
  (each item in a quote is a first insurance), follow-up discount −15 % on
  every contract after the first one.
* A 5 G processing fee is added at the very end.

The final premium is rounded up — in the office's favour.

### Claims

* Every damaged item carries a 100 G deductible.
* Items with an enchantment level ≥ 8 are reimbursed at 50 % of the damage
  amount; the 50 % clause wins over the dragon material clause.
* Dragon material is reimbursed in full.
* The total payout of a policy is capped at twice the insurance sum; the
  remaining cap is reported with every claim.

Payouts are rounded down — in the office's favour.

## Layout

```
src/claim-office.ts    the rules of the office
src/cli.ts             the `claim-office` command line interface
src/*.spec.ts          the test suite
tests/scenarios/       acceptance scenarios (input + expected output)
```

## Tests

```bash
pnpm test
```
