# Licensing and attribution

**MIT applies only to the source files below.** Each has an SPDX header. The [MIT text](LICENSES/MIT.txt) uses the public account name `1665740435-Mantou` for the copyright notice.

- [`scripts/standings.mjs`](scripts/standings.mjs)
- [`tests/cli.test.mjs`](tests/cli.test.mjs)

This is the complete list for this revision. Only original contributions that the holder is entitled to license are covered. Everything else retains its existing terms. No license is added for unlisted files, data, artwork, fonts, marks or dependencies. An import or build step does not extend the grant. Preserve existing copyright notices.

## Match data and earlier code

The original analytics modules, their supporting types and earlier tests have no separate license in the inspected snapshot. The Git author alone does not establish the rights to relicense those files. Confirm ownership of the extracted modules before adding them here. The command imports compiled ranking code, so its license alone cannot authorize distribution of the entire tool.

The example vote totals are fictional. The numeric fixture and any player data, uploads, game artwork, logos and League of Legends or Riot Games marks are outside the code grant. No fonts or media are bundled in the source snapshot.

## Build dependencies

The locked toolchain uses TypeScript (Apache-2.0), Vite and Vitest (MIT). The lock also includes platform packages, ISC and BSD-3-Clause entries. Review `node_modules/typescript/ThirdPartyNoticeText.txt` and the installed packages' notices when packaging tools. The generated Node modules use relative imports and need no third-party runtime package.
