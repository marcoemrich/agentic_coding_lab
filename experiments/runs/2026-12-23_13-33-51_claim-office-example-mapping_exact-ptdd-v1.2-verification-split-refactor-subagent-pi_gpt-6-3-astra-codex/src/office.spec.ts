import { describe, it, expect } from 'vitest'
import { spawnSync } from 'node:child_process'
import { runScenario } from './scenario.ts'
import { quote as priceQuote } from './quote.ts'

function run(yearsWithMHPCO: number, ...steps: unknown[]) {
  return spawnSync('./claim-office', [], {
    input: JSON.stringify({ customer: { yearsWithMHPCO }, steps }), encoding: 'utf8'
  })
}

function expectRejected(...steps: unknown[]) {
  const response = run(0, ...steps)
  expect(response.status).not.toBe(0)
  expect(response.stderr.trim()).not.toBe('')
  expect(response.stdout).toBe('')
}

function results(years: number, ...steps: unknown[]) {
  const response = run(years, ...steps)
  expect(response.status, response.stderr).toBe(0)
  const output = JSON.parse(response.stdout)
  expect(output).toEqual({ results: expect.any(Array) })
  return output.results
}

function quote(...items: Parameters<typeof priceQuote>[0]['items']) {
  return { op: 'quote' as const, items }
}

function damage({ type }: { type: string }, amount: number) {
  return { itemType: type, amount }
}

function claim(policy: number, ...damages: { itemType: string; amount: number }[]) {
  return { op: 'claim' as const, policy, incident: { cause: 'dragon attack', damages } }
}

function scenario(...steps: (ReturnType<typeof quote> | ReturnType<typeof claim>)[]) {
  return runScenario({ customer: { yearsWithMHPCO: 0 }, steps })
}

const types = ['sword', 'amulet', 'staff', 'potion', 'rune', 'moonstone']
const [sword, amulet, staff, potion, rune, moonstone] = types.map(type => ({ type }))

function premium(...items: Parameters<typeof priceQuote>[0]['items']) {
  return priceQuote({ items }).premium
}

describe('claim-office', () => {
  it('empty quote costs only 5', () => {
    expect(results(0, quote())).toEqual([{ premium: 5 }])
  })
  it('first quotes on bases 100/60/80/40/25/25 add 10% and fee: 115/71/93/49/33/33', () => {
    expect(results(0, quote(sword))).toEqual([{ premium: 115 }])
    expect([sword, amulet, staff, potion, rune, moonstone].map(item => premium(item)))
      .toEqual([115, 71, 93, 49, 33, 33])
  })
  it('component counts 2/3/4/7 give bases 50/60/100/175 and premiums 60/71/115/198 (197.5 rounds up)', () => {
    expect([2, 3, 4, 7].map(count => premium(...Array(count).fill(rune))))
      .toEqual([60, 71, 115, 198])
  })
  it('curse adds 50 on sword only: level 4 plus plain amulet base 160 becomes 210 then 231', () => {
    const blade = { ...sword, enchantment: 4 }
    expect(premium(blade, amulet)).toBe(181)
    expect(premium({ ...blade, cursed: true }, amulet)).toBe(231)
  })
  it('level 5 adds 30 on sword only, with or without curse: with amulet 211/261', () => {
    expect([false, true].map(cursed => premium({ ...sword, enchantment: 5, cursed }, amulet)))
      .toEqual([211, 261])
  })
  it('loyalty starts at two years: sword and amulet cost 181 then 149', () => {
    expect([1, 2].map(years => results(years, quote(sword, amulet))[0].premium))
      .toEqual([181, 149])
  })
  it('each later sword keeps assessment but saves 15: 115/100/100', () => {
    expect(results(0, quote(sword), quote(sword), quote(sword)))
      .toEqual([{ premium: 115 }, { premium: 100 }, { premium: 100 }])
  })
  it('broomstick quote exits nonzero with stderr and no stdout', () => {
    expectRejected(quote(sword), quote({ type: 'broomstick' }))
  })
  it('empty claims expose double values as caps 2000/1200/1600/800/500/500', () => {
    expect(types.map(type => scenario(quote({ type }), claim(0))[1]))
      .toEqual([2000, 1200, 1600, 800, 500, 500].map(remainingCap => ({ payout: 0, remainingCap })))
  })
  it('standard deductible: steel level 3 sword 500 pays 400 leaves 1600; rune 200 pays 100 leaves 400', () => {
    const blade = { ...sword, material: 'steel', enchantment: 3 }
    expect([
      scenario(quote(blade), claim(0, damage(sword, 500)))[1],
      scenario(quote(rune), claim(0, damage(rune, 200)))[1]
    ]).toEqual([{ payout: 400, remainingCap: 1600 }, { payout: 100, remainingCap: 400 }])
  })
  it('sub-deductible 50 pays zero without reducing another payout of 200', () => {
    expect(scenario(quote(sword, amulet), claim(0, damage(sword, 50), damage(amulet, 300)))[1])
      .toEqual({ payout: 200, remainingCap: 3000 })
  })
  it('dragon sword levels 5/7/8/9 damages 800/1000/1000/1000 pay 700/900/400/400; steel 9 pays 400', () => {
    function payout(material: string, enchantment: number, amount = 1000) {
      const blade = { ...sword, material, enchantment }
      const result = scenario(quote(blade), claim(0, damage(sword, amount)))[1]
      return 'payout' in result && result.payout
    }
    expect([payout('dragon', 5, 800), payout('dragon', 7), payout('dragon', 8),
      payout('dragon', 9), payout('steel', 9)]).toEqual([700, 900, 400, 400, 400])
  })
  it('two swords cap 4000: level 8 damage 901 pays 350 not 350.5; two such damages pay 701', () => {
    const blade = { ...sword, enchantment: 8 }
    const hit = damage(sword, 901)
    expect(scenario(quote(blade, blade), claim(0, hit), claim(0, hit, hit)).slice(1))
      .toEqual([{ payout: 350, remainingCap: 3650 }, { payout: 701, remainingCap: 2949 }])
  })
  it('successive sword claims 1500 pay 1400 then 600 leaving 600 then 0', () => {
    const loss = claim(0, damage(sword, 1500))
    expect(scenario(quote(sword), loss, loss).slice(1)).toEqual([
      { payout: 1400, remainingCap: 600 }, { payout: 600, remainingCap: 0 }
    ])
  })
  it('uninsured amulet or unknown damage exits nonzero with stderr', () => {
    for (const item of [amulet, { type: 'broomstick' }]) {
      expectRejected(quote(sword), claim(0, damage(item, 200)))
    }
  })
  it('excess sword damage rejects entire claim with nonzero exit', () => {
    expectRejected(quote(sword, amulet), claim(0, damage(sword, 500), damage(sword, 300)))
  })
  it('negative damage -200 exits nonzero with stderr', () => {
    expectRejected(quote(sword), claim(0, damage(sword, -200)))
  })

  describe('validation', () => {
    it('policies at steps 0 and 2 retain independent caps 1600 and 1100', () => {
      expect(scenario(quote(sword), claim(0, damage(sword, 500)), quote(amulet),
        claim(2, damage(amulet, 200)), claim(0))).toEqual([
        { premium: 115 }, { payout: 400, remainingCap: 1600 }, { premium: 62 },
        { payout: 100, remainingCap: 1100 }, { payout: 0, remainingCap: 1600 }
      ])
    })
    it('dragon attack sword 500 and amulet 300 pays 600 from 3200 leaves 2600', () => {
      expect(scenario(quote(sword, amulet), claim(0, damage(sword, 500), damage(amulet, 300)))[1])
        .toEqual({ payout: 600, remainingCap: 2600 })
    })
    it('split by type: 2+1 base 75 costs 88; 3+3 base 120 costs 137', () => {
      expect(premium(rune, rune, moonstone)).toBe(88)
      expect(premium(rune, rune, rune, moonstone, moonstone, moonstone)).toBe(137)
    })
    it('newcomer cursed steel sword level 3 costs 165 but cap stays 2000', () => {
      const blade = { ...sword, material: 'steel', enchantment: 3, cursed: true }
      expect(scenario(quote(blade), claim(0))).toEqual([
        { premium: 165 }, { payout: 0, remainingCap: 2000 }
      ])
    })
    it('three-year second contract cursed steel sword level 7 costs 160', () => {
      const blade = { ...sword, material: 'steel', enchantment: 7, cursed: true }
      expect(results(3, quote(amulet), quote(blade))).toEqual([{ premium: 59 }, { premium: 160 }])
    })
    it('sword plus rune block keeps sum 1750 and cap 3500', () => {
      expect(scenario(quote(sword, rune, rune, rune), claim(0))).toEqual([
        { premium: 181 }, { payout: 0, remainingCap: 3500 }
      ])
    })
    it('schema: five years silver amulet level 2 costs 59; fire 200 pays 100 leaves 1100', () => {
      const pendant = { ...amulet, material: 'silver', enchantment: 2, cursed: false }
      const fire = { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [damage(amulet, 200)] } }
      expect(results(5, quote(pendant), fire)).toEqual([
        { premium: 59 }, { payout: 100, remainingCap: 1100 }
      ])
    })
    it('two swords matched in order each take deductible: 500 at 3 and 300 at 8 pay 450 leaving 3550', () => {
      const pair = quote({ ...sword, enchantment: 3 }, { ...sword, enchantment: 8 })
      expect(scenario(pair, claim(0, damage(sword, 500), damage(sword, 300)))[1])
        .toEqual({ payout: 450, remainingCap: 3550 })
    })
  })
})
