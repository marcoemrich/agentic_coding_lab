import { readFileSync } from 'node:fs'
import { resultsFor } from './scenario.js'

const { steps, customer } = JSON.parse(readFileSync(0, 'utf8'))
try {
  const results = resultsFor(steps, customer.yearsWithMHPCO)
  console.log(JSON.stringify({ results }))
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
}
