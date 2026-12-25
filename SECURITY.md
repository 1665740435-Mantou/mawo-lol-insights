# Security

## Local use

Run the standings CLI on a local copy of synthetic or de-identified tallies. It reads the input into memory, prints public IDs and computes a next-tier estimate for each row. Bound input size when wrapping it in another service. Keep real names, linked accounts, match history and uploads out of examples and logs.

For a ranking hang or data mix-up, provide the smallest set of invented IDs, counts and seat positions that shows the problem. Include the affected axis and whether the player was on the first or second team.

## Reporting

Use the repository's private vulnerability reporting option if available, or an established private channel with the maintainer. If neither is available, request a private contact without disclosing details. Keep sensitive reports out of public issues and pull requests. Include the commit ID, platform, runtime versions, impact and a minimal reproduction.

The current main branch is the review target. No backport schedule or response-time commitment is published.
