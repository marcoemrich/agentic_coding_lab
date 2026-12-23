import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { run, type Damage, type Item, type Scenario } from './office.js'

const quote = (...items: Item[]) => ({ op: 'quote' as const, items })
const scenario = (yearsWithMHPCO: number, ...steps: Scenario['steps']) =>
  ({ customer: { yearsWithMHPCO }, steps })

describe('Claim office', () => {
  it('empty quote costs 5', () => {
    expect(run(scenario(0, quote()))).toEqual({ results: [{ premium: 5 }] })
  })
  const sword = { type: 'sword' }
  function price(...items: Item[]) {
    const [result] = run(scenario(1, quote(...items))).results
    if (!('premium' in result)) throw new Error('Expected quote')
    return result.premium
  }
  it('sword base 100 plus first insurance costs 115 at one year', () => {
    expect(price(sword)).toBe(115)
  })
  const amulet = { type: 'amulet' }
  it('amulet base 60 costs 71', () => {
    expect(price(amulet)).toBe(71)
  })
  const staff = { type: 'staff' }
  it('staff base 80 costs 93', () => {
    expect(price(staff)).toBe(93)
  })
  const potion = { type: 'potion' }
  it('potion base 40 costs 49', () => {
    expect(price(potion)).toBe(49)
  })
  const rune = { type: 'rune' }
  it('two runes base 50 cost 60', () => {
    expect(price(rune, rune)).toBe(60)
  })
  const moonstone = { type: 'moonstone' }
  it('two runes and moonstone base 75 round up to 88', () => {
    expect(price(rune, rune, moonstone)).toBe(88)
  })
  it('three runes base 60 cost 71', () => {
    expect(price(rune, rune, rune)).toBe(71)
  })
  const steel = { ...sword, material: 'steel', enchantment: 3 }
  const cursed = { ...steel, cursed: true }
  it('newcomer cursed steel sword level 3 costs 165', () => {
    expect(run(scenario(0, quote(cursed))).results).toEqual([{ premium: 165 }])
  })
  it('level 5 sword and plain amulet cost 211', () => {
    expect(price({ ...sword, enchantment: 5 }, amulet)).toBe(211)
  })
  it('two years discount on sword gives 95', () => {
    expect(run(scenario(2, quote(sword))).results).toEqual([{ premium: 95 }])
  })
  it('second contract at three years cursed steel sword level 7 costs 160', () => {
    const next = quote({ ...cursed, enchantment: 7 })
    expect(run(scenario(3, quote(amulet), next)).results).toEqual([{ premium: 59 }, { premium: 160 }])
  })
  const damage = (item: Item, amount: number) => ({ itemType: item.type, amount })
  const claim = (policy: number, ...damages: Damage[]) => ({
    op: 'claim' as const, policy, incident: { cause: 'dragon attack', damages },
  })
  const settle = (item: Item, amount: number) =>
    run(scenario(0, quote(item), claim(0, damage(item, amount)))).results[1]

  it('steel sword level 3 damage 500 pays 400 leaves 1600', () => {
    expect(settle(steel, 500)).toEqual({ payout: 400, remainingCap: 1600 })
  })
  const cli = (input: Scenario) => spawnSync('./claim-office', {
    input: JSON.stringify(input), encoding: 'utf8',
  })
  it('schema silver amulet at five years costs 59 fire pays 100 leaves 1100', () => {
    const silver = { ...amulet, material: 'silver', enchantment: 2, cursed: false }
    const fire = claim(0, damage(amulet, 200))
    fire.incident.cause = 'fire'
    const result = cli(scenario(5, quote(silver), fire))
    expect(result.status).toBe(0)
    expect(JSON.parse(result.stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }],
    })
  })
  it('staff value 800 cap 1600', () => {
    expect(settle(staff, 100)).toEqual({ payout: 0, remainingCap: 1600 })
  })
  it('potion value 400 cap 800', () => {
    expect(settle(potion, 100)).toEqual({ payout: 0, remainingCap: 800 })
  })
  it('rune damage 200 pays 100 leaves 400', () => {
    expect(settle(rune, 200)).toEqual({ payout: 100, remainingCap: 400 })
  })
  const dragon = { ...sword, material: 'dragon', enchantment: 8 }
  it('dragon sword level 8 damage 1000 pays 400', () => {
    expect(settle(dragon, 1000)).toEqual({ payout: 400, remainingCap: 1600 })
  })
  const enchanted = { ...steel, enchantment: 9 }
  it('level 9 damage 901 rounds 350.5 down to 350', () => {
    expect(settle(enchanted, 901)).toEqual({ payout: 350, remainingCap: 1650 })
  })
  it('damage below deductible pays zero without reducing cap', () => {
    expect(settle(sword, 50)).toEqual({ payout: 0, remainingCap: 2000 })
  })
  it('successive sword claims 1500 pay 1400 then 600 leaving 600 then zero', () => {
    const loss = claim(0, damage(sword, 1500))
    expect(run(scenario(0, quote(sword), loss, loss)).results.slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 },
    ])
  })
  const broomstick = { type: 'broomstick' }
  function expectRejected(input: Scenario) {
    const result = cli(input)
    expect(result.status).toBeGreaterThan(0)
    expect(result.stdout).not.toContain('results')
    expect(result.stderr.trim()).not.toBe('')
    return result.stderr
  }
  it('broomstick quote exits nonzero with stderr and no results', () => {
    expect(expectRejected(scenario(0, quote(broomstick)))).toMatch(/broomstick|unknown item/i)
  })
  it('uninsured amulet exits nonzero with stderr', () => {
    expectRejected(scenario(0, quote(sword), claim(0, damage(amulet, 300))))
  })
  it('excess sword damages reject entire claim nonzero with stderr', () => {
    const hit = damage(sword, 500)
    expectRejected(scenario(0, quote(sword), claim(0, hit, hit)))
  })
  it('negative damage -200 exits nonzero with stderr', () => {
    expectRejected(scenario(0, quote(sword), claim(0, damage(sword, -200))))
  })

  describe('validation', () => {
    it('moonstone value 250 cap 500', () => {
      expect(settle(moonstone, 100)).toEqual({ payout: 0, remainingCap: 500 })
    })
    it('four runes base 100 cost 115', () => {
      expect(price(rune, rune, rune, rune)).toBe(115)
    })
    it('seven runes base 175 round 197.5 to 198', () => {
      expect(price(...Array(7).fill(rune))).toBe(198)
    })
    it('three runes and three moonstones base 120 cost 137', () => {
      expect(price(rune, rune, rune, moonstone, moonstone, moonstone)).toBe(137)
    })
    it('cursed sword and amulet base 160 plus 50 cost 231', () => {
      expect(price(cursed, amulet)).toBe(231)
    })
    it('level 5 cursed sword costs 195', () => {
      expect(price({ ...cursed, enchantment: 5 })).toBe(195)
    })
    it('level 4 plain sword costs 115', () => {
      expect(price({ ...steel, enchantment: 4 })).toBe(115)
    })
    it('level 4 cursed sword costs 165', () => {
      expect(price({ ...cursed, enchantment: 4 })).toBe(165)
    })
    it('two fractional component premiums round only once to 60', () => {
      expect(price(rune, moonstone)).toBe(60)
    })
    it('dragon attack sword 500 amulet 300 pays 600 from cap 3200', () => {
      const attack = claim(0, damage(sword, 500), damage(amulet, 300))
      expect(run(scenario(0, quote(sword, amulet), attack)).results[1])
        .toEqual({ payout: 600, remainingCap: 2600 })
    })
    it('dragon sword level 9 damage 1000 pays 400', () => {
      expect(settle({ ...dragon, enchantment: 9 }, 1000)).toEqual({ payout: 400, remainingCap: 1600 })
    })
    it('dragon sword level 5 damage 800 pays 700', () => {
      expect(settle({ ...dragon, enchantment: 5 }, 800)).toEqual({ payout: 700, remainingCap: 1300 })
    })
    it('steel sword level 9 damage 1000 pays 400', () => {
      expect(settle(enchanted, 1000)).toEqual({ payout: 400, remainingCap: 1600 })
    })
    it('two swords cap 4000 two damages of 500 pay 800', () => {
      const hit = damage(sword, 500)
      expect(run(scenario(0, quote(sword, sword), claim(0, hit, hit))).results[1])
        .toEqual({ payout: 800, remainingCap: 3200 })
    })
    it('two half payouts combine to 701 before rounding', () => {
      const hit = damage(sword, 901)
      expect(run(scenario(0, quote(enchanted, dragon), claim(0, hit, hit))).results[1])
        .toEqual({ payout: 701, remainingCap: 3299 })
    })
    it('cursed sword premium 165 cap 2000', () => {
      expect(run(scenario(0, quote(cursed), claim(0, damage(sword, 100)))).results)
        .toEqual([{ premium: 165 }, { payout: 0, remainingCap: 2000 }])
    })
    it('sword and three runes sum 1750 cap 3500', () => {
      const policy = quote(sword, rune, rune, rune)
      expect(run(scenario(0, policy, claim(0, damage(rune, 100)))).results)
        .toEqual([{ premium: 181 }, { payout: 0, remainingCap: 3500 }])
    })
    it('third quote still discounted and policies at steps 0 and 2 have independent caps', () => {
      const loss = claim(0, damage(sword, 1500))
      const input = scenario(0, quote(sword), loss, quote(amulet),
        claim(2, damage(amulet, 200)), quote(sword), loss)
      expect(run(input).results).toEqual([
        { premium: 115 }, { payout: 1400, remainingCap: 600 },
        { premium: 62 }, { payout: 100, remainingCap: 1100 },
        { premium: 100 }, { payout: 600, remainingCap: 0 },
      ])
    })
    it('unknown damage type exits nonzero with stderr', () => {
      expectRejected(scenario(0, quote(sword), claim(0, damage(broomstick, 300))))
    })
  })
})
