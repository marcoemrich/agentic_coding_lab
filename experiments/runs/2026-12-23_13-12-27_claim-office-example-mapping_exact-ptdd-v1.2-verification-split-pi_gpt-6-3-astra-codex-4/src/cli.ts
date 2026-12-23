import { readFileSync } from 'node:fs'
import { run } from './scenario.js'

try {
  const { customer, steps } = JSON.parse(readFileSync(0, 'utf8'))
  console.log(JSON.stringify({ results: run(steps, customer.yearsWithMHPCO) }))
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
}
