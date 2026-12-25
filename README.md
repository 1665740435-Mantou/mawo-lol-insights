# Mawo Match Insights

**League of Legends analytics for community in-house games**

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

## Run the checks

With Node.js 24 and npm, run the commands below. Try changing a seat or removing a kill count in the fixture.

```sh
npm ci
npm run check
npm test
```

This excerpt contains the calculation modules, supporting types and 18 tests. All match examples are synthetic. The production site, player records and uploads remain private.

---

**More from my creator portfolio**

[Orbit Desk Lab](https://github.com/1665740435-Mantou/orbit-desk-lab) · [Golden Path](https://github.com/1665740435-Mantou/golden-path) · [Nuomi Esports News](https://github.com/1665740435-Mantou/nuomi-esports-template) · [Esports Editing Skill](https://github.com/1665740435-Mantou/esports-profile-edit) · [Esports Video Studio](https://github.com/1665740435-Mantou/esports-video-studio)
