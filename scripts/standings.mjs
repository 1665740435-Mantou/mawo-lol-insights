// SPDX-FileCopyrightText: 2026 1665740435-Mantou
// SPDX-License-Identifier: MIT
import {readFileSync} from 'node:fs'
import {computeStandings, pointsToNextRealm} from '../dist/domain/ranking.js'
import {DEFAULT_REALM_THRESHOLDS as thresholds} from '../dist/domain/policy.js'

try {
  if (process.argv.length !== 3) throw Error('Usage: node scripts/standings.mjs <tallies.json>')
  const rows = JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, ''))
  if (!Array.isArray(rows)) throw Error('Expected an array of tallies')
  const board = computeStandings(rows, thresholds)
  console.log(JSON.stringify(board.map(row => ({
    ...row, pointsToNext: pointsToNextRealm(row, board, thresholds),
  })), null, 2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
