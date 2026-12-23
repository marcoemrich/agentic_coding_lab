import { describe, expect, it } from 'vitest'

import { spawnSync } from 'node:child_process'
import { premium, type Item } from './office.js'

function cli(steps: unknown[], yearsWithMHPCO = 0) {
  return spawnSync('./claim-office', {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }), encoding: 'utf8'
  })
}

function expectRejected(steps: unknown[]) {
  const output = cli(steps)
  expect(output.status).not.toBe(0)
  expect(output.stderr.trim()).not.toBe('')
  expect(output.stdout).toBe('')
}

import { run } from './scenario.js'

const damage = (itemType: string, amount: number) => ({ itemType, amount })
const claim = (policy: number, ...damages: ReturnType<typeof damage>[]) => ({
  op: 'claim' as const, policy, incident: { cause: 'dragon attack', damages }
})
const quote = (...items: Item[]) => ({ op: 'quote' as const, items })
const copies = (type: string, count: number) => Array.from({ length: count }, () => ({ type }))

function singleLoss(type: string, amount: number) {
  return run([quote({ type }), claim(0, damage(type, amount))])[1]
}

function swordLoss(material: string, enchantment: number, amount: number) {
  const sword = { type: 'sword', material, enchantment }
  return run([quote(sword), claim(0, damage('sword', amount))])[1]
}

describe('claim office', () => {
  it('empty quote costs 5', () => {
    expect(premium([])).toBe(5)
  })
  it('plain sword base 100 plus first assessment costs 115 at one year', () => {
    expect(premium([{ type: 'sword' }], 1)).toBe(115)
  })
  it('amulet base 60 costs 71', () => {
    expect(premium([{ type: 'amulet' }])).toBe(71)
  })
  it('staff base 80 costs 93', () => {
    expect(premium([{ type: 'staff' }])).toBe(93)
  })
  it('potion base 40 costs 49', () => {
    expect(premium([{ type: 'potion' }])).toBe(49)
  })
  it('two runes base 50 cost 60', () => {
    expect(premium(copies('rune', 2))).toBe(60)
  })
  it('two runes and moonstone base 75 cost 88 rounded up', () => {
    expect(premium([...copies('rune', 2), { type: 'moonstone' }])).toBe(88)
  })
  it('three runes base 60 cost 71', () => {
    expect(premium(copies('rune', 3))).toBe(71)
  })
  it('newcomer cursed steel sword level 3 costs 165', () => {
    expect(premium([{ type: 'sword', material: 'steel', enchantment: 3, cursed: true }])).toBe(165)
  })
  it('cursed level 5 sword and plain amulet cost 261', () => {
    expect(premium([{ type: 'sword', cursed: true, enchantment: 5 }, { type: 'amulet' }])).toBe(261)
  })
  it('two years earns loyalty: sword costs 95', () => {
    expect(premium([{ type: 'sword' }], 2)).toBe(95)
  })
  it('three years second contract cursed steel sword level 7 costs 160', () => {
    const sword = { type: 'sword', material: 'steel', enchantment: 7, cursed: true }
    const output = cli([quote({ type: 'amulet' }), quote(sword)], 3)
    expect(JSON.parse(output.stdout)).toEqual({ results: [{ premium: 59 }, { premium: 160 }] })
  })
  it('broomstick exits nonzero with stderr and no stdout', () => {
    expectRejected([quote({ type: 'broomstick' })])
  })
  it('steel sword level 3 damage 500 pays 400 leaving 1600', () => {
    const sword = { type: 'sword', material: 'steel', enchantment: 3 }
    expect(run([quote(sword), claim(0, damage('sword', 500))])[1])
      .toEqual({ payout: 400, remainingCap: 1600 })
  })
  it('schema silver amulet at five years costs 59 and fire 200 pays 100 leaving 1100', () => {
    const amulet = { type: 'amulet', material: 'silver', enchantment: 2, cursed: false }
    const fire = claim(0, damage('amulet', 200))
    fire.incident.cause = 'fire'
    const output = cli([quote(amulet), fire], 5)
    expect(output.status).toBe(0)
    expect(JSON.parse(output.stdout)).toEqual({
      results: [{ premium: 59 }, { payout: 100, remainingCap: 1100 }]
    })
  })
  it('staff damage 200 pays 100 leaving 1500', () => {
    expect(singleLoss('staff', 200)).toEqual({ payout: 100, remainingCap: 1500 })
  })
  it('potion damage 200 pays 100 leaving 700', () => {
    expect(singleLoss('potion', 200)).toEqual({ payout: 100, remainingCap: 700 })
  })
  it('rune damage 200 pays 100 leaving 400', () => {
    expect(singleLoss('rune', 200)).toEqual({ payout: 100, remainingCap: 400 })
  })
  it('sword and amulet 500 and 300 pay 600 from cap 3200 leaving 2600', () => {
    const policy = quote({ type: 'sword' }, { type: 'amulet' })
    const attack = claim(0, damage('sword', 500), damage('amulet', 300))
    expect(run([policy, attack])[1]).toEqual({ payout: 600, remainingCap: 2600 })
  })
  it('damage below deductible pays zero leaving 2000', () => {
    expect(singleLoss('sword', 50)).toEqual({ payout: 0, remainingCap: 2000 })
  })
  it('dragon sword level 8 damage 1000 pays 400', () => {
    expect(swordLoss('dragon', 8, 1000)).toMatchObject({ payout: 400 })
  })
  it('level 9 steel damage 901 pays 350 not 350.5', () => {
    expect(swordLoss('steel', 9, 901)).toEqual({ payout: 350, remainingCap: 1650 })
  })
  it('successive sword claims 1500 pay 1400 then 600 leaving 600 then zero', () => {
    const loss = claim(0, damage('sword', 1500))
    expect(run([quote({ type: 'sword' }), loss, loss]).slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 },
      { payout: 600, remainingCap: 0 }
    ])
  })
  it('uninsured amulet exits nonzero with stderr', () => {
    expectRejected([quote({ type: 'sword' }), claim(0, damage('amulet', 300))])
  })
  it('two damages against one sword reject entire claim nonzero', () => {
    const hit = damage('sword', 500)
    expectRejected([quote({ type: 'sword' }), claim(0, hit, hit)])
  })
  it('negative damage -200 exits nonzero with stderr', () => {
    expectRejected([quote({ type: 'sword' }), claim(0, damage('sword', -200))])
  })

  describe('validation', () => {
    it('step two policy after claim has independent cap and follow-up premium 62', () => {
      const loss = claim(0, damage('sword', 500))
      const steps = [quote({ type: 'sword' }), loss, quote({ type: 'amulet' }),
        claim(2, damage('amulet', 200)), loss]
      expect(run(steps)).toEqual([
        { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 },
        { payout: 100, remainingCap: 1100 }, { payout: 400, remainingCap: 1200 }
      ])
    })
    it('moonstone damage 200 pays 100 leaving 400', () => {
      expect(singleLoss('moonstone', 200)).toEqual({ payout: 100, remainingCap: 400 })
    })
    it('four runes base 100 cost 115', () => {
      expect(premium(copies('rune', 4))).toBe(115)
    })
    it('seven runes base 175 cost 198 not 197.5', () => {
      expect(premium(copies('rune', 7))).toBe(198)
    })
    it('three runes and three moonstones base 120 cost 137', () => {
      expect(premium([...copies('rune', 3), ...copies('moonstone', 3)])).toBe(137)
    })
    it('cursed sword and plain amulet base 160 plus curse 50 cost 231', () => {
      expect(premium([{ type: 'sword', cursed: true }, { type: 'amulet' }])).toBe(231)
    })
    it('plain and cursed level 4 swords cost 275 together', () => {
      const sword = { type: 'sword', enchantment: 4 }
      expect(premium([sword, { ...sword, cursed: true }])).toBe(275)
    })
    it('uncursed level 5 sword costs 145', () => {
      expect(premium([{ type: 'sword', enchantment: 5 }])).toBe(145)
    })
    it('two fractional component assessments round once to 60', () => {
      expect(premium([{ type: 'rune' }, { type: 'moonstone' }])).toBe(60)
    })
    it('third quote still gets follow-up and assessment: sword costs 100', () => {
      const sword = quote({ type: 'sword' })
      expect(run([sword, sword, sword])[2]).toEqual({ premium: 100 })
    })
    it('dragon level 9 damage 1000 pays 400', () => {
      expect(swordLoss('dragon', 9, 1000)).toMatchObject({ payout: 400 })
    })
    it('dragon level 5 damage 800 pays 700', () => {
      expect(swordLoss('dragon', 5, 800)).toMatchObject({ payout: 700 })
    })
    it('steel level 9 damage 1000 pays 400', () => {
      expect(swordLoss('steel', 9, 1000)).toMatchObject({ payout: 400 })
    })
    it('two swords cap 4000 take separate deductibles and pay 800 leaving 3200', () => {
      const hit = damage('sword', 500)
      expect(run([quote(...copies('sword', 2)), claim(0, hit, hit)])[1])
        .toEqual({ payout: 800, remainingCap: 3200 })
    })
    it('same type matches in policy order and two half gold fractions yield 701', () => {
      const enchanted = { type: 'sword', enchantment: 8 }
      const policy = quote(enchanted, enchanted, { type: 'sword' })
      const loss = claim(0, damage('sword', 901), damage('sword', 701), damage('sword', 200))
      expect(run([policy, loss])[1]).toEqual({ payout: 701, remainingCap: 5299 })
    })
    it('cursed sword premium 165 still has cap 2000', () => {
      const policy = quote({ type: 'sword', cursed: true })
      expect(run([policy, claim(0, damage('sword', 500))])).toEqual([
        { premium: 165 }, { payout: 400, remainingCap: 1600 }
      ])
    })
    it('sword and three runes have cap 3500 despite block price', () => {
      const policy = quote({ type: 'sword' }, ...copies('rune', 3))
      expect(run([policy, claim(0, damage('rune', 200))])).toEqual([
        { premium: 181 }, { payout: 100, remainingCap: 3400 }
      ])
    })
    it('unknown damage type exits nonzero with stderr', () => {
      expectRejected([quote({ type: 'sword' }), claim(0, damage('broomstick', 500))])
    })
    it('exhausted policy pays zero leaving zero', () => {
      const loss = claim(0, damage('sword', 1500))
      expect(run([quote({ type: 'sword' }), loss, loss, loss])[3])
        .toEqual({ payout: 0, remainingCap: 0 })
    })
  })
})
