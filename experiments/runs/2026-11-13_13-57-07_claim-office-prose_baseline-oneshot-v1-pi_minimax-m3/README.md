# MHPCO Claim Office

Policy management for the *Most Honorable Privileged Claims Office for Magical
Risks and Cursed Items*.

## Usage

```bash
echo '{"customer":{"yearsWithMHPCO":0},"steps":[{"op":"quote","items":[{"type":"sword"}]}]}' \
  | ./bin/claim-office
# {"results":[{"premium":115}]}
```

The executable reads a JSON scenario from stdin and writes
`{"results":[...]}` to stdout.

## Rules implemented

### Quoting a premium

| item      | insured value | base premium |
| --------- | ------------- | ------------ |
| sword     | 1000 G        | 100 G        |
| amulet    | 600 G         | 60 G         |
| staff     | 800 G         | 80 G         |
| potion    | 400 G         | 40 G         |
| component | 250 G         | 25 G         |

* A building block of three alike components costs 60 G (20 G per component).
* Cursed items: +50 % risk surcharge.
* Enchantment level >= 5: +30 % risk surcharge.
* Customers with >= 2 years at MHPCO: 20 % loyalty discount.
* First insurance: +10 % initial assessment surcharge.
* Every contract after the first: 15 % discount.
* 5 G processing fee on every premium.
* All amounts are rounded to whole G in the MHPCO's favour (premiums up,
  payouts down).

### Processing claims

* 100 G deductible per damage event.
* Total payout per policy is capped at twice the insurance sum; the remaining
  cap is reported with every claim.
* Damage to items with enchantment level >= 8 is reimbursed at 50 %.
* Damage to items made of dragon material is reimbursed in full.

## Layout

* `src/domain/pricing.ts` – price list and premium calculation
* `src/domain/claims.ts` – deductible, reimbursement rules and cap
* `src/domain/validation.ts` – JSON schema validation of the scenario
* `src/scenario.ts` – sequential processing of the steps
* `src/cli.ts` – command line entry point (stdin → stdout)
* `bin/claim-office` – executable wrapper

## Development

```bash
pnpm test     # vitest
pnpm lint     # eslint
pnpm build    # tsc -> dist/
```
