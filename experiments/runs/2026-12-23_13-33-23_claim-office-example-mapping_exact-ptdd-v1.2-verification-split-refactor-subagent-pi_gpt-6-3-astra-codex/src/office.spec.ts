import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

function run(yearsWithMHPCO: number, steps: unknown[]) {
  return spawnSync('./claim-office', [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }),
    encoding: 'utf8',
  })
}

function results(years: number, ...steps: unknown[]) {
  const response = run(years, steps)
  expect(response.status, response.stderr).toBe(0)
  return JSON.parse(response.stdout).results
}

function expectRejection(response: ReturnType<typeof run>) {
  expect(response.status).not.toBe(0)
  expect(response.stderr.trim()).not.toBe('')
}

function quote(...items: unknown[]) {
  return { op: 'quote', items }
}

function claim(policy: number, ...entries: [string, number][]) {
  const damages = entries.map(([itemType, amount]) => ({ itemType, amount }))
  return { op: 'claim', policy, incident: { cause: 'dragon attack', damages } }
}

describe('claim-office', () => {
  it('01 empty quote costs only 5', () => {
    expect(results(0, quote())).toEqual([{ premium: 5 }])
  })
  it('02 first insurance price list: sword 115, amulet 71, staff 93, potion 49, rune and moonstone 33 each', () => {
    const prices = { sword: 115, amulet: 71, staff: 93, potion: 49, rune: 33, moonstone: 33 }
    for (const [type, premium] of Object.entries(prices)) {
      expect(results(0, quote({ type })), type).toEqual([{ premium }])
    }
  })
  it('03 two runes base 50 cost 60, keeping fractions until the end', () => {
    expect(results(0, quote({ type: 'rune' }, { type: 'rune' }))).toEqual([{ premium: 60 }])
  })
  it('04 exactly three runes base 60 cost 71', () => {
    expect(results(0, quote(...Array(3).fill({ type: 'rune' })))).toEqual([{ premium: 71 }])
  })
  it('05 cursed sword and plain amulet base 160 plus 50 risk cost 231', () => {
    const items = quote({ type: 'sword', cursed: true }, { type: 'amulet' })
    expect(results(0, items)).toEqual([{ premium: 231 }])
  })
  it('06 enchanted 5 sword with plain potion adds 30 to base 140 before assessment and fee: 189', () => {
    const items = quote({ type: 'sword', enchantment: 5 }, { type: 'potion' })
    expect(results(0, items)).toEqual([{ premium: 189 }])
  })
  it('07 exactly two years discounts sword by 20 to 95', () => {
    expect(results(2, quote({ type: 'sword' }))).toEqual([{ premium: 95 }])
  })
  it('08 subsequent new swords keep assessment but save 15: 115,100,100', () => {
    const sword = quote({ type: 'sword' })
    expect(results(0, sword, sword, sword)).toEqual([{ premium: 115 }, { premium: 100 }, { premium: 100 }])
  })
  it('09 broomstick quote exits nonzero with stderr and no stdout', () => {
    const response = run(0, [quote({ type: 'broomstick' })])
    expectRejection(response)
    expect(response.stdout).toBe('')
  })
  it('10 standard steel sword level 3 damage 500 pays 400 leaving 1600', () => {
    const sword = quote({ type: 'sword', material: 'steel', enchantment: 3 })
    expect(results(0, sword, claim(0, ['sword', 500]))).toEqual([
      { premium: 115 }, { payout: 400, remainingCap: 1600 },
    ])
  })
  it('11 insured value schedule: caps 2000,1200,1600,800,500,500 before 100 payout each', () => {
    const caps = { sword: 2000, amulet: 1200, staff: 1600, potion: 800, rune: 500, moonstone: 500 }
    for (const [type, cap] of Object.entries(caps)) {
      expect(results(0, quote({ type }), claim(0, [type, 200]))[1], type)
        .toEqual({ payout: 100, remainingCap: cap - 100 })
    }
  })
  it('12 sword 500 and amulet 300 each lose 100: pay 600 of 3200', () => {
    const policy = quote({ type: 'sword' }, { type: 'amulet' })
    expect(results(0, policy, claim(0, ['sword', 500], ['amulet', 300]))[1])
      .toEqual({ payout: 600, remainingCap: 2600 })
  })
  it('13 below deductible damage contributes zero, not a negative payout', () => {
    expect(results(0, quote({ type: 'sword' }), claim(0, ['sword', 50]))[1])
      .toEqual({ payout: 0, remainingCap: 2000 })
  })
  it('14 dragon sword level 8 damage 1000 pays 400', () => {
    const sword = quote({ type: 'sword', material: 'dragon', enchantment: 8 })
    expect(results(0, sword, claim(0, ['sword', 1000]))[1].payout).toBe(400)
  })
  it('15 level 9 damage 901 rounds 350.5 down to 350 leaving 1650', () => {
    const sword = quote({ type: 'sword', enchantment: 9 })
    expect(results(0, sword, claim(0, ['sword', 901]))[1]).toEqual({ payout: 350, remainingCap: 1650 })
  })
  it('16 successive 1500 sword claims pay 1400 then 600 leaving 600 then 0', () => {
    const damage = claim(0, ['sword', 1500])
    expect(results(0, quote({ type: 'sword' }), damage, damage)).toEqual([
      { premium: 115 }, { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 },
    ])
  })
  it('18 two sword damages on one sword reject entire claim: nonzero, stderr, no results', () => {
    const response = run(0, [quote({ type: 'sword' }), claim(0, ['sword', 500], ['sword', 300])])
    expectRejection(response)
    expect(response.stdout).toBe('')
  })
  it('19 negative damage -200 exits nonzero with stderr', () => {
    const response = run(0, [quote({ type: 'sword' }), claim(0, ['sword', -200])])
    expectRejection(response)
  })

  describe('validation', () => {
    it('17 quote at step 2 has independent cap: amulet pays 100 leaving 1100, sword still has 1600', () => {
      const steps = [quote({ type: 'sword' }), claim(0, ['sword', 500]), quote({ type: 'amulet' }),
        claim(2, ['amulet', 200]), claim(0, ['sword', 100])]
      expect(results(0, ...steps)).toEqual([
        { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 },
        { payout: 100, remainingCap: 1100 }, { payout: 0, remainingCap: 1600 },
      ])
    })
    it('20 four runes base 100 cost 115', () => {
      expect(results(0, quote(...Array(4).fill({ type: 'rune' })))).toEqual([{ premium: 115 }])
    })
    it('21 seven runes base 175 round 197.5 to 198', () => {
      expect(results(0, quote(...Array(7).fill({ type: 'rune' })))).toEqual([{ premium: 198 }])
    })
    it('22 two runes and moonstone base 75 cost 88', () => {
      const items = quote({ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' })
      expect(results(0, items)).toEqual([{ premium: 88 }])
    })
    it('23 three runes and three moonstones base 120 cost 137', () => {
      const items = quote(...Array(3).fill({ type: 'rune' }), ...Array(3).fill({ type: 'moonstone' }))
      expect(results(0, items)).toEqual([{ premium: 137 }])
    })
    it('24 newcomer cursed steel sword level 3 costs 165 but cap stays 2000', () => {
      const sword = quote({ type: 'sword', material: 'steel', enchantment: 3, cursed: true })
      expect(results(0, sword, claim(0, ['sword', 500]))).toEqual([
        { premium: 165 }, { payout: 400, remainingCap: 1600 },
      ])
    })
    it('25 level 4 sword at one year costs 115 plain or 165 cursed', () => {
      const sword = { type: 'sword', enchantment: 4 }
      expect(results(1, quote(sword))).toEqual([{ premium: 115 }])
      expect(results(1, quote({ ...sword, cursed: true }))).toEqual([{ premium: 165 }])
    })
    it('26 level 5 cursed sword costs 195', () => {
      const sword = quote({ type: 'sword', enchantment: 5, cursed: true })
      expect(results(0, sword)).toEqual([{ premium: 195 }])
    })
    it('27 three-year second contract cursed steel sword level 7 costs 160', () => {
      const sword = quote({ type: 'sword', material: 'steel', enchantment: 7, cursed: true })
      expect(results(3, quote({ type: 'amulet' }), sword)[1]).toEqual({ premium: 160 })
    })
    it('28 dragon sword level 9 damage 1000 pays 400', () => {
      const sword = quote({ type: 'sword', material: 'dragon', enchantment: 9 })
      expect(results(0, sword, claim(0, ['sword', 1000]))[1].payout).toBe(400)
    })
    it('29 dragon sword level 5 damage 800 pays 700', () => {
      const sword = quote({ type: 'sword', material: 'dragon', enchantment: 5 })
      expect(results(0, sword, claim(0, ['sword', 800]))[1].payout).toBe(700)
    })
    it('30 steel sword level 9 damage 1000 pays 400', () => {
      const sword = quote({ type: 'sword', material: 'steel', enchantment: 9 })
      expect(results(0, sword, claim(0, ['sword', 1000]))[1].payout).toBe(400)
    })
    it('31 two swords cap 4000, damages 500 and 300 pay 600 leaving 3400', () => {
      const swords = quote({ type: 'sword' }, { type: 'sword' })
      expect(results(0, swords, claim(0, ['sword', 500], ['sword', 300]))[1])
        .toEqual({ payout: 600, remainingCap: 3400 })
    })
    it('32 sword and rune block cost 181, sum 1750, rune damage 200 pays 100 leaving 3400', () => {
      const items = quote({ type: 'sword' }, ...Array(3).fill({ type: 'rune' }))
      expect(results(0, items, claim(0, ['rune', 200]))).toEqual([
        { premium: 181 }, { payout: 100, remainingCap: 3400 },
      ])
    })
    it('33 two half-gold remainders combine before rounding: 701', () => {
      const sword = { type: 'sword', enchantment: 9 }
      const damage = claim(0, ['sword', 901], ['sword', 901])
      expect(results(0, quote(sword, sword), damage)[1].payout).toBe(701)
    })
    it('34 uninsured amulet exits nonzero with stderr', () => {
      expectRejection(run(0, [quote({ type: 'sword' }), claim(0, ['amulet', 200])]))
    })
    it('35 unknown damaged type exits nonzero with stderr', () => {
      expectRejection(run(0, [quote({ type: 'sword' }), claim(0, ['broomstick', 200])]))
    })
    it('36 schema silver amulet at five years costs 59, fire damage 200 pays 100 leaving 1100', () => {
      const amulet = quote({ type: 'amulet', material: 'silver', enchantment: 2, cursed: false })
      const fire = claim(0, ['amulet', 200])
      fire.incident.cause = 'fire'
      const response = run(5, [amulet, fire])
      expect(response.status, response.stderr).toBe(0)
      expect(JSON.parse(response.stdout)).toEqual({
        results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
      })
    })
  })
})
