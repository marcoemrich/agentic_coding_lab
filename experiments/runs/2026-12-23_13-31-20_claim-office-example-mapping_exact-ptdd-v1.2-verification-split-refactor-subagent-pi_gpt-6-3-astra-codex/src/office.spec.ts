import { describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'

function run(steps: unknown[], yearsWithMHPCO = 0) {
  return spawnSync('./claim-office', [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }), encoding: 'utf8'
  })
}

function results(steps: unknown[], years = 0) {
  const output = run(steps, years)
  expect(output.status, output.stderr).toBe(0)
  return JSON.parse(output.stdout).results
}

const quote = (...items: unknown[]) => ({ op: 'quote', items })

const damage = (itemType: string, amount: number) => ({ itemType, amount })
const claim = (damages: ReturnType<typeof damage>[], policy = 0, cause = 'dragon attack') => ({
  op: 'claim', policy, incident: { cause, damages }
})
const sword = { type: 'sword' }
const amulet = { type: 'amulet' }
const moonstone = { type: 'moonstone' }
const rune = { type: 'rune' }

describe('claim-office', () => {
  it('01 empty quote charges only 5', () => {
    expect(results([quote()])).toEqual([{ premium: 5 }])
  })
  it('02 first premiums include 10%: sword 115, amulet 71, staff 93, potion 49, rune and moonstone 33 each', () => {
    for (const [type, premium] of Object.entries({ sword: 115, amulet: 71, staff: 93, potion: 49, rune: 33, moonstone: 33 })) {
      expect(results([quote({ type })])).toEqual([{ premium }])
    }
  })
  it('03 exactly three runes cost 60 base, 71 final', () => {
    expect(results([quote(rune, rune, rune)])).toEqual([{ premium: 71 }])
  })
  it('04 cursed sword plus amulet: 160 base, 210 with risk, 231 final', () => {
    expect(results([quote({ ...sword, cursed: true }, amulet)])).toEqual([{ premium: 231 }])
  })
  it('05 cursed level 5 sword plus plain potion: both risks on sword only, 239', () => {
    expect(results([quote({ ...sword, cursed: true, enchantment: 5 }, { type: 'potion' })])).toEqual([{ premium: 239 }])
  })
  it('06 at two years loyalty takes 20% off base: cursed sword 145', () => {
    expect(results([quote({ ...sword, cursed: true })], 2)).toEqual([{ premium: 145 }])
  })
  it('07 three years: sword 95 then new cursed steel level 7 sword 160 then sword 80', () => {
    const newSword = { ...sword, material: 'steel', enchantment: 7, cursed: true }
    expect(results([quote(sword), quote(newSword), quote(sword)], 3)).toEqual([
      { premium: 95 }, { premium: 160 }, { premium: 80 }
    ])
  })
  it('08 broomstick quote exits nonzero with stderr and no results', () => {
    const output = run([quote(sword), quote({ type: 'broomstick' })])
    expect(output.status).not.toBe(0)
    expect(output.stderr.trim()).not.toBe('')
    expect(output.stdout).not.toContain('results')
  })
  it('09 standard claims deduct 100 from 500 and leave twice value less 400: sword 1600, amulet 800, staff 1200, potion 400, rune and moonstone 100', () => {
    for (const [type, remainingCap] of Object.entries({ sword: 1600, amulet: 800, staff: 1200, potion: 400, rune: 100, moonstone: 100 })) {
      const item = type === 'sword' ? { type, material: 'steel', enchantment: 3 } : { type }
      expect(results([quote(item), claim([damage(type, 500)])])[1]).toEqual({ payout: 400, remainingCap })
    }
  })
  it('10 attack on sword 500 and amulet 300 pays 600 from cap 3200 leaving 2600', () => {
    expect(results([quote(sword, amulet), claim([damage('sword', 500), damage('amulet', 300)])])[1])
      .toEqual({ payout: 600, remainingCap: 2600 })
  })
  it('11 below deductible pays zero per item: 50 and 200 pay 100', () => {
    expect(results([quote(sword, amulet), claim([damage('sword', 50), damage('amulet', 200)])])[1].payout).toBe(100)
  })
  it('12 dragon level 8 sword damage 1000 pays 400 leaving 1600', () => {
    const item = { ...sword, material: 'dragon', enchantment: 8 }
    expect(results([quote(item), claim([damage('sword', 1000)])])[1]).toEqual({ payout: 400, remainingCap: 1600 })
  })
  it('13 two sword claims of 1500 pay 1400 then 600 leaving 600 then zero', () => {
    const loss = claim([damage('sword', 1500)])
    expect(results([quote(sword), loss, loss]).slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }
    ])
  })
  it('14 two sword damages on one insured sword reject whole claim: nonzero and stderr', () => {
    const output = run([quote(sword), claim([damage('sword', 500), damage('sword', 300)])])
    expect(output.status).not.toBe(0)
    expect(output.stderr.trim()).not.toBe('')
    expect(output.stdout).not.toContain('payout')
  })
  it('15 damage -200 exits nonzero with stderr', () => {
    const output = run([quote(sword), claim([damage('sword', -200)])])
    expect(output.status).not.toBe(0)
    expect(output.stderr.trim()).not.toBe('')
  })

  describe('validation', () => {
    it('16 two runes 50 base, 60 final', () => {
      expect(results([quote(rune, rune)])).toEqual([{ premium: 60 }])
    })
    it('17 four runes 100 base, 115 final', () => {
      expect(results([quote(rune, rune, rune, rune)])).toEqual([{ premium: 115 }])
    })
    it('18 seven runes 175 base, 197.5 rounds to 198', () => {
      expect(results([quote(...Array(7).fill(rune))])).toEqual([{ premium: 198 }])
    })
    it('19 two runes and moonstone 75 base, 88 final', () => {
      expect(results([quote(rune, rune, moonstone)])).toEqual([{ premium: 88 }])
    })
    it('20 three of each 120 base, 137 final', () => {
      expect(results([quote(rune, rune, rune, moonstone, moonstone, moonstone)])).toEqual([{ premium: 137 }])
    })
    it('21 level 4 sword plain 115 or cursed 165 at one year', () => {
      const item = { ...sword, enchantment: 4 }
      expect(results([quote(item)], 1)).toEqual([{ premium: 115 }])
      expect(results([quote({ ...item, cursed: true })], 1)).toEqual([{ premium: 165 }])
    })
    it('22 newcomer cursed steel level 3 sword 165, cap 2000', () => {
      const item = { ...sword, material: 'steel', enchantment: 3, cursed: true }
      expect(results([quote(item), claim([damage('sword', 100)])])).toEqual([
        { premium: 165 }, { payout: 0, remainingCap: 2000 }
      ])
    })
    it('23 follow-up loyalty and first assessment on combined 160 base with cursed sword and amulet: 175', () => {
      expect(results([quote(amulet), quote({ ...sword, cursed: true }, amulet)], 3)[1]).toEqual({ premium: 175 })
    })
    it('24 two different components keep fractions to final 60', () => {
      expect(results([quote(rune, moonstone)])).toEqual([{ premium: 60 }])
    })
    it('25 schema silver amulet at five years costs 59; fire 200 pays 100 leaving 1100', () => {
      const item = { ...amulet, material: 'silver', enchantment: 2, cursed: false }
      expect(results([quote(item), claim([damage('amulet', 200)], 0, 'fire')], 5)).toEqual([
        { premium: 59 }, { payout: 100, remainingCap: 1100 }
      ])
    })
    it('26 rune damage 200 pays 100 leaving 400', () => {
      expect(results([quote(rune), claim([damage('rune', 200)])])[1]).toEqual({ payout: 100, remainingCap: 400 })
    })
    it('27 dragon level 9 damage 1000 pays 400', () => {
      const item = { ...sword, material: 'dragon', enchantment: 9 }
      expect(results([quote(item), claim([damage('sword', 1000)])])[1].payout).toBe(400)
    })
    it('28 dragon level 5 damage 800 pays 700', () => {
      const item = { ...sword, material: 'dragon', enchantment: 5 }
      expect(results([quote(item), claim([damage('sword', 800)])])[1].payout).toBe(700)
    })
    it('29 steel level 9 damage 1000 pays 400', () => {
      const item = { ...sword, material: 'steel', enchantment: 9 }
      expect(results([quote(item), claim([damage('sword', 1000)])])[1].payout).toBe(400)
    })
    it('30 two swords sum 2000, cap 4000; separate 500 and 300 damages pay 600 leaving 3400', () => {
      const attack = claim([damage('sword', 500), damage('sword', 300)])
      expect(results([quote(sword, sword), attack])).toEqual([
        { premium: 225 }, { payout: 600, remainingCap: 3400 }
      ])
    })
    it('31 sword and rune block sum 1750, cap 3500; three 200 rune losses leave 3200', () => {
      const loss = damage('rune', 200)
      expect(results([quote(sword, rune, rune, rune), claim([loss, loss, loss])])).toEqual([
        { premium: 181 }, { payout: 300, remainingCap: 3200 }
      ])
    })
    it('32 payout 350.5 rounds down to 350 leaving 1650', () => {
      const item = { ...sword, enchantment: 8 }
      expect(results([quote(item), claim([damage('sword', 901)])])[1]).toEqual({ payout: 350, remainingCap: 1650 })
    })
    it('33 two 350.5 reimbursements retain fractions and pay 701', () => {
      const item = { ...sword, enchantment: 8 }
      const loss = damage('sword', 901)
      expect(results([quote(item, item), claim([loss, loss])])[1].payout).toBe(701)
    })
    it('34 policy step 2 after claim has separate cap: payouts 400, 100, 1600', () => {
      expect(results([
        quote(sword), claim([damage('sword', 500)]),
        quote(amulet), claim([damage('amulet', 200)], 2),
        claim([damage('sword', 2000)], 0)
      ])).toEqual([
        { premium: 115 }, { payout: 400, remainingCap: 1600 },
        { premium: 62 }, { payout: 100, remainingCap: 1100 },
        { payout: 1600, remainingCap: 0 }
      ])
    })
    it('35 uninsured amulet on sword policy exits nonzero with stderr', () => {
      const output = run([quote(sword), claim([damage('amulet', 200)])])
      expect(output.status).not.toBe(0)
      expect(output.stderr.trim()).not.toBe('')
    })
    it('36 unknown broomstick damage exits nonzero with stderr', () => {
      const output = run([quote(sword), claim([damage('broomstick', 200)])])
      expect(output.status).not.toBe(0)
      expect(output.stderr.trim()).not.toBe('')
    })
    it('37 level 7 staff and level 8 potion damage 400 each pay 300 and 100 leaving 2000', () => {
      const staff = { type: 'staff', enchantment: 7 }
      const potion = { type: 'potion', enchantment: 8 }
      const staffLoss = damage('staff', 400)
      const potionLoss = damage('potion', 400)
      expect(results([quote(staff), claim([staffLoss])])[1].payout).toBe(300)
      expect(results([quote(potion), claim([potionLoss])])[1].payout).toBe(100)
      expect(results([quote(staff, potion), claim([potionLoss, staffLoss])])[1])
        .toEqual({ payout: 400, remainingCap: 2000 })
    })
  })
})
