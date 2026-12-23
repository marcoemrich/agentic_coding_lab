import { readFileSync } from 'node:fs'
import { runScenario } from './scenario.ts'

try {
  const scenario = JSON.parse(readFileSync(0, 'utf8'))
  console.log(JSON.stringify({ results: runScenario(scenario) }))
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
