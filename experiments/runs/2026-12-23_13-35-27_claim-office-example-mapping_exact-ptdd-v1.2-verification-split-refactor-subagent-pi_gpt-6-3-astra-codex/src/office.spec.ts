import { resultsFor } from './scenario.js'
import { prices, premium, type Item } from "./office.js"
import { describe, expect, it } from "vitest"
import { spawnSync } from "node:child_process"

function cli(steps: unknown[], yearsWithMHPCO = 0) {
  return spawnSync("./claim-office", {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }), encoding: "utf8"
  })
}

function quote(...items: Item[]) { return { op: 'quote' as const, items } }

describe('Claim office', () => {
  it('01 empty quote via claim-office returns fee 5', () => {
    const result = cli([quote()])
    expect(result.status).toBe(0)
    expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 5 }] })
  })
  it('02 price list: sword 100/1000, amulet 60/600, staff 80/800, potion 40/400, rune and moonstone 25/250', () => {
    expect(prices).toEqual({
      sword: { base: 100, value: 1000 }, amulet: { base: 60, value: 600 },
      staff: { base: 80, value: 800 }, potion: { base: 40, value: 400 },
      rune: { base: 25, value: 250 }, moonstone: { base: 25, value: 250 }
    })
  })
  const rune = { type: 'rune' } as const
  it('03 two runes base 50 plus first assessment and fee costs 60', () => {
    expect(JSON.parse(cli([quote(rune, rune)]).stdout).results).toEqual([{ premium: 60 }])
  })
  it('04 three runes base 60 costs 71', () => {
    expect(premium([rune, rune, rune])).toBe(71)
  })
  it('05 cursed sword and plain amulet base 160 plus 50 risk costs 231', () => {
    expect(premium([{ type: "sword", cursed: true }, { type: "amulet" }])).toBe(231)
  })
  it('06 cursed level 5 sword and amulet add 30 more for 261', () => {
    expect(premium([{ type: "sword", cursed: true, enchantment: 5 }, { type: "amulet" }])).toBe(261)
  })
  it('07 two years discounts base 160 by 32 for 229 with both risks', () => {
    expect(premium([{ type: "sword", cursed: true, enchantment: 5 }, { type: "amulet" }], 2)).toBe(229)
  })
  it('08 successive swords keep assessment but cost 115 then 100 then 100', () => {
    const contract = quote({ type: "sword" })
    expect(JSON.parse(cli([contract, contract, contract]).stdout).results).toEqual([
      { premium: 115 }, { premium: 100 }, { premium: 100 }
    ])
  })
  it('09 premium 197.5 rounds up to 198', () => {
    expect(premium([{ type: "sword" }, rune, rune, { type: "moonstone" }])).toBe(198)
  })
  it('10 broomstick quote exits nonzero with stderr and no results', () => {
    const result = cli([{ op: 'quote', items: [{ type: 'broomstick' }] }])
    expect(result.status).not.toBe(0)
    expect(result.stdout).toBe("")
    expect(result.stderr).toContain("broomstick")
  })
  const sword = { type: 'sword', material: 'steel', enchantment: 3 } as const
  function damage(itemType: string, amount: number) { return { itemType, amount } }
  function claim(policy: number, ...damages: ReturnType<typeof damage>[]) {
    return { op: 'claim' as const, policy, incident: { cause: 'dragon attack', damages } }
  }
  it('11 steel level 3 sword damage 500 pays 400 leaving 1600', () => {
    const result = cli([quote(sword), claim(0, damage('sword', 500))])
    expect(result.status).toBe(0)
    expect(JSON.parse(result.stdout).results[1]).toEqual({ payout: 400, remainingCap: 1600 })
  })
  const amulet = { type: 'amulet' } as const
  it('12 dragon attack on sword 500 and amulet 300 pays 600 leaving 2600 of 3200', () => {
    expect(resultsFor([quote(sword, amulet), claim(0, damage('sword', 500), damage('amulet', 300))])[1])
      .toEqual({ payout: 600, remainingCap: 2600 })
  })
  it('13 below deductible pays zero without offsetting another payout of 400', () => {
    expect(resultsFor([quote(sword, amulet), claim(0, damage("sword", 500), damage("amulet", 50))])[1])
      .toMatchObject({ payout: 400 })
  })
  it('14 dragon level 8 sword damage 1000 pays 400', () => {
    const dragon = { ...sword, material: "dragon", enchantment: 8 }
    expect(resultsFor([quote(dragon), claim(0, damage("sword", 1000))])[1])
      .toMatchObject({ payout: 400 })
  })
  it('15 reimbursement 350.5 rounds down to 350 leaving 1650', () => {
    expect(resultsFor([quote({ ...sword, enchantment: 8 }), claim(0, damage("sword", 901))])[1])
      .toEqual({ payout: 350, remainingCap: 1650 })
  })
  it('16 successive 1500 sword claims pay 1400 then 600 leaving 600 then zero', () => {
    const loss = claim(0, damage("sword", 1500))
    expect(resultsFor([quote(sword), loss, loss]).slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }
    ])
  })
  it('17 quote at step 2 has independent cap 1200 after sword claim; amulet pays 100 leaving 1100', () => {
    const loss = claim(0, damage("sword", 500))
    const results = resultsFor([quote(sword), loss, quote(amulet), claim(2, damage("amulet", 200)), loss])
    expect(results[3]).toEqual({ payout: 100, remainingCap: 1100 })
    expect(results[4]).toEqual({ payout: 400, remainingCap: 1200 })
  })
  it('18 two sword damages on one sword exit nonzero with stderr and no partial results', () => {
    const hit = damage("sword", 500)
    const result = cli([quote(sword), claim(0, hit, hit)])
    expect(result.status).not.toBe(0)
    expect(result.stderr.trim()).not.toBe("")
    expect(result.stdout).toBe("")
  })
  it('19 negative damage -200 exits nonzero with stderr', () => {
    const result = cli([quote(sword), claim(0, damage("sword", -200))])
    expect(result.status).not.toBe(0)
    expect(result.stderr).toMatch(/negative.*-200/i)
    expect(result.stdout).toBe("")
  })

  describe('validation', () => {
    it('20 four runes base 100 cost 115', () => {
      expect(premium(Array(4).fill(rune))).toBe(115)
    })
    it('21 seven runes base 175 cost 198', () => {
      expect(premium(Array(7).fill(rune))).toBe(198)
    })
    it('22 two runes and moonstone base 75 cost 88', () => {
      expect(premium([rune, rune, { type: "moonstone" }])).toBe(88)
    })
    const moonstone = { type: 'moonstone' } as const
    it('23 three runes and three moonstones base 120 cost 137', () => {
      expect(premium([rune, rune, rune, moonstone, moonstone, moonstone])).toBe(137)
    })
    it('24 newcomer cursed steel level 3 sword costs 165 cap 2000', () => {
      expect(resultsFor([quote({ ...sword, cursed: true }), claim(0, damage('sword', 100))]))
        .toEqual([{ premium: 165 }, { payout: 0, remainingCap: 2000 }])
    })
    it('25 level 4 plain sword costs 115', () => {
      expect(premium([{ ...sword, enchantment: 4 }])).toBe(115)
    })
    it('26 level 4 cursed sword costs 165', () => {
      expect(premium([{ ...sword, enchantment: 4, cursed: true }])).toBe(165)
    })
    it('27 level 5 plain sword costs 145', () => {
      expect(premium([{ ...sword, enchantment: 5 }])).toBe(145)
    })
    it('28 three years second contract cursed steel level 7 sword costs 160', () => {
      const newSword = { ...sword, cursed: true, enchantment: 7 }
      expect(resultsFor([quote(amulet), quote(newSword)], 3)[1]).toEqual({ premium: 160 })
    })
    it('29 rune damage 200 pays 100 leaving 400', () => {
      expect(resultsFor([quote(rune), claim(0, damage('rune', 200))])[1])
        .toEqual({ payout: 100, remainingCap: 400 })
    })
    function swordClaim(material: string, enchantment: number, amount: number) {
      return resultsFor([quote({ ...sword, material, enchantment }), claim(0, damage('sword', amount))])[1]
    }
    it('30 dragon level 9 damage 1000 pays 400', () => {
      expect(swordClaim('dragon', 9, 1000)).toMatchObject({ payout: 400 })
    })
    it('31 dragon level 5 damage 800 pays 700', () => {
      expect(swordClaim('dragon', 5, 800)).toMatchObject({ payout: 700 })
    })
    it('32 steel level 9 damage 1000 pays 400', () => {
      expect(swordClaim('steel', 9, 1000)).toMatchObject({ payout: 400 })
    })
    it('33 two swords sum 2000 cap 4000 two damages 500 each pay 800 leaving 3200', () => {
      const hit = damage('sword', 500)
      expect(resultsFor([quote(sword, sword), claim(0, hit, hit)])[1])
        .toEqual({ payout: 800, remainingCap: 3200 })
    })
    it('34 sword and rune block sum 1750 cap 3500', () => {
      expect(resultsFor([quote(sword, rune, rune, rune), claim(0, damage('rune', 100))])[1])
        .toEqual({ payout: 0, remainingCap: 3500 })
    })
    it('35 two half payouts of 0.5 combine to 1', () => {
      const enchanted = { ...sword, enchantment: 8 }
      const hit = damage('sword', 201)
      expect(resultsFor([quote(enchanted, enchanted), claim(0, hit, hit)])[1]).toMatchObject({ payout: 1 })
    })
    function expectUncovered(itemType: string) {
      const result = cli([quote(sword), claim(0, damage(itemType, 300))])
      expect(result.status).not.toBe(0)
      expect(result.stderr).toContain(itemType)
      expect(result.stdout).toBe('')
    }
    it('36 uninsured amulet exits nonzero with stderr', () => {
      expectUncovered('amulet')
    })
    it('37 unknown damage type exits nonzero with stderr', () => {
      expectUncovered('broomstick')
    })
    it('38 schema fire example five years silver amulet costs 59 pays 100 leaves 1100', () => {
      const result = cli([
        quote({ ...amulet, material: 'silver', enchantment: 2, cursed: false }),
        { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [damage('amulet', 200)] } }
      ], 5)
      expect(JSON.parse(result.stdout)).toEqual({
        results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }]
      })
    })
    function quoteAndCheckCap(item: Item) {
      return resultsFor([quote(item), claim(0, damage(item.type, 100))])
    }
    it('39 staff costs 93 cap 1600', () => {
      expect(quoteAndCheckCap({ type: 'staff' })).toEqual([
        { premium: 93 }, { payout: 0, remainingCap: 1600 }
      ])
    })
    it('40 potion costs 49 cap 800', () => {
      expect(quoteAndCheckCap({ type: 'potion' })).toEqual([
        { premium: 49 }, { payout: 0, remainingCap: 800 }
      ])
    })
    it('41 moonstone costs 33 cap 500', () => {
      expect(quoteAndCheckCap(moonstone)).toEqual([
        { premium: 33 }, { payout: 0, remainingCap: 500 }
      ])
    })
    it('42 level 7 damage 500 pays 400', () => {
      expect(swordClaim('steel', 7, 500)).toMatchObject({ payout: 400 })
    })
    it('43 one year costs 115 for sword', () => {
      expect(premium([sword], 1)).toBe(115)
    })
    it('44 duplicate swords matched in order level 8 then plain damages 600 and 300 pay 400', () => {
      const contract = quote({ ...sword, enchantment: 8 }, sword)
      const losses = claim(0, damage('sword', 600), damage('sword', 300))
      expect(resultsFor([contract, losses])[1]).toMatchObject({ payout: 400 })
    })
    it('45 two cursed runes preserve fractional surcharges for premium 85', () => {
      const cursed = { ...rune, cursed: true }
      expect(premium([cursed, cursed])).toBe(85)
    })
  })
})
