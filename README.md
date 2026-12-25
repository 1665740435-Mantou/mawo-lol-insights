# Mawo Match Insights

**League of Legends analytics for community in-house games**

**[Source license and exclusions](LICENSING.md)** — MIT covers the listed match analytics, ranking code, CLI and tests. Match data, game branding and dependencies are excluded.

## Run a four-player league

From this directory, use Node.js 24 and npm.

```
npm ci --ignore-scripts
npm run check
npm test
npm run example
```

The example compiles TypeScript and reads [league.json](examples/league.json). Reed leads with four points. Kite and Moss tie for second, and Ash ranks fourth. Ash needs four more points to pass the tie. The leader has no next tier, so `pointsToNext` is `null`.

To use your own file, run `npm run build` and then `node scripts/standings.mjs tallies.json`. Supply a JSON array of rows like `{"publicId":"Fern","up":4,"down":1}`. IDs must be unique nonblank strings. Vote counts must be nonnegative safe integers. A bad input exits with code 1 and a diagnostic on stderr. No account, network service or database is required after installation.

The build writes JavaScript and type declarations to `dist/`. For match analysis, import `radar` from `./dist/domain/insights.js`. See the [ten-game fixture](tests/insights.test.ts) for the match shape.

I built this part of Mawo to answer questions that come up after a ten-player lobby breaks up. How often did I join my team's kills? Who do I play with most? How do we rank a tie without giving one player an arbitrary advantage?

## What happens when a teammate leaves a field blank?

Imagine a 20:30 game on Garen. You finish 6/2/3 with 12,300 damage and 123 CS. Your team has 12 kills, so your kill participation is **(6 + 3) / 12 = 75%**.

Now remove one teammate's kill count. Treating that blank as zero could inflate your participation. I made each metric track its own sample size. The game still contributes damage and CS, while participation waits for a complete team total.

The [ten-game fixture](tests/insights.test.ts) repeats those stats across three champions. These are the expected results under Mawo's community scoring rules.

| Metric | Average or count | Score out of 100 |
| --- | ---: | ---: |
| Kills | 6.0 | 50 |
| Survival | 2.0 deaths | 80 |
| Participation | 75% | 75 |
| Damage per minute | 600 | 60 |
| CS per minute | 6.0 | 60 |
| Champion pool | 3 | 30 |

## Two more decisions I turned into tests

- [Teammates and opponents](src/domain/insights.ts) follow actual team assignments in each game. Full player IDs distinguish similar names, and linked accounts count once per match.
- [Community standings](src/domain/ranking.ts) give scores of 3, 1, 1 and −2 the ranks 1, 2, 2 and 4. A public ID keeps tied rows in a consistent order. Both players keep the same rank and tier.

## Project notes

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Version and roadmap](ROADMAP.md) · [Licensing and attribution](LICENSING.md)
