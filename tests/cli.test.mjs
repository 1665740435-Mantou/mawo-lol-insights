// SPDX-FileCopyrightText: 2026 1665740435-Mantou
// SPDX-License-Identifier: MIT
import {execFileSync} from 'node:child_process'
import {expect, it} from 'vitest'

it('runs the compiled example in Node without a bundler alias', () => {
  const output = execFileSync(process.execPath, ['scripts/standings.mjs', 'examples/league.json'])
  const rows = JSON.parse(output.toString())
  expect(rows.map(r => [r.publicId, r.rank, r.pointsToNext])).toEqual([
    ['Reed', 1, null], ['Kite', 2, 1], ['Moss', 2, 1], ['Ash', 4, 4],
  ])
})
