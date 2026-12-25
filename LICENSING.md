# Licensing and attribution

Copyright (c) 2026 1665740435-Mantou

The copyright holder licenses the original project code in the files listed below under the [MIT License](LICENSES/MIT.txt), subject to the exclusions on this page. This includes earlier and newly added code, whether written directly or with AI assistance, to the extent the holder has the right to license it.

The list applies even where a file has no SPDX header. A listed file can contain excluded material. Include the MIT copyright and permission notice with copies or substantial portions of the covered code. Preserve all existing notices.

## Covered source files

Paths are relative to the repository root. Only the listed paths are included.

### Analytics and public types

- [`src/api/contract.ts`](src/api/contract.ts)
- [`src/domain/club.ts`](src/domain/club.ts)
- [`src/domain/insights.ts`](src/domain/insights.ts)
- [`src/domain/journal.ts`](src/domain/journal.ts)
- [`src/domain/policy.ts`](src/domain/policy.ts)
- [`src/domain/profile.ts`](src/domain/profile.ts)
- [`src/domain/ranking.ts`](src/domain/ranking.ts)

### Command and test runner

- [`scripts/standings.mjs`](scripts/standings.mjs)
- [`vitest.config.ts`](vitest.config.ts)

### Tests

- [`tests/cli.test.mjs`](tests/cli.test.mjs)
- [`tests/insights.test.ts`](tests/insights.test.ts)
- [`tests/standings.test.ts`](tests/standings.test.ts)

## Scope limits

Files outside the list receive no new license here. This includes the documentation, repository metadata, CI workflows and JSON configuration. Third-party and unverified external code, dependencies, data and fixtures, identity marks, fonts, artwork, images, audio, video and other media are excluded even when embedded in a listed file. MIT covers the test logic. Test inputs and generated media stay outside the grant.

Imports, builds and bundled copies do not extend this grant. Existing licenses and copyright notices continue to apply. No trademark or endorsement rights are granted.

## Data and game references

The grant includes the algorithms, application types, command and test logic. It excludes `examples/league.json`, the example vote totals, embedded match and player records, uploaded material and any real or synthetic datasets. No game artwork, player identity, League of Legends or Riot Games branding, or font files are licensed here.

## Build dependencies

The locked toolchain uses TypeScript (Apache-2.0), Vite and Vitest (MIT). The lock also includes platform packages, ISC and BSD-3-Clause entries. Review `node_modules/typescript/ThirdPartyNoticeText.txt` and the installed packages' notices when packaging tools. The generated Node modules use relative imports and need no third-party runtime package.
