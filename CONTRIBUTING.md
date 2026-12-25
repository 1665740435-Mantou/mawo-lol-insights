# Contributing to Match Insights

Use Node.js 24. From the repository root run `npm ci --ignore-scripts`, `npm run check` and `npm test`. The test command emits JavaScript and declarations before Vitest exercises the CLI. To inspect one calculation, use `node scripts/standings.mjs examples/league.json` after the build.

## Where to start

- For a ranking rule, change `src/domain/ranking.ts` or `policy.ts` and add a boundary in `tests/standings.test.ts`. Show the order for both permutations of a tie. Compare thresholds against the unrounded percentile.
- For a radar metric, start with `tests/insights.test.ts`. Change one seat or one missing number and assert the affected sample count as well as the score. Keep real zeros distinct from missing values.
- For command output, update `tests/cli.test.mjs` and check that the compiled JavaScript runs in plain Node. Runtime imports need a relative path with a .js extension.

Use made-up IDs. Include the smallest input, the expected arithmetic and the command output in the pull request. Leave `dist/` out. Explain lock changes with the exact package and reason.

## Review and rights

Use a focused branch. Explain the observed problem, why the fix works and which checks you ran. Add only material you have permission to contribute. Identify the author, source and terms for any new file or dependency. Keep existing notices. Follow [the file-level license list](LICENSING.md) and use [private reporting](SECURITY.md) for sensitive issues.
