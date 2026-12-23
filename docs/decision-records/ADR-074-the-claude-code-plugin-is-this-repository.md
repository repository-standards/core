# ADR-074: The Claude Code plugin is this repository, and it carries only the way in

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-22 |
| **Author** | Łukasz Bodurka (drafted by the agent on the owner's instruction, awaiting ratification) |
| **Tags** | distribution, skills, plugin |

## Context

Claude Code users look for tools in plugin directories, and this project cannot be listed in one
without a plugin manifest. [ADR-009](ADR-009-skills-lifecycle-vs-transition.md) names
plugin distribution as the event that reopens it: once skills can be installed, perhaps nothing
needs to ship in the tree.

## Options considered

- **A - Everything in the plugin.** Rejected: an adopted repo has every skill twice, or loses them
  for whoever lacks the plugin, and the hooks would deny commands in repos that never adopted.
- **B - A thin plugin that fetches the standard when it runs.** Rejected: it runs content the
  directory never reviewed.
- **C - A separate folder or branch holding a copy.** Rejected: a second source for the tree, which
  ADR-014 removed.
- **D - The repository root is the plugin (chosen).** `skills/` already holds exactly the two
  transition skills, next to the files they read.

## Decision

D. `.claude-plugin/plugin.json` sits at the repo root and ships `align-to-standards` and
`record-run`. It declares no hooks and no MCP servers. Lifecycle skills and guards still land in the
adopted repository, so ADR-009's split stands. `.claude-plugin/marketplace.json` makes the
repository installable without a third-party directory.

The plugin and its marketplace are both named `repositorystandards`, like the domain and the npm
scope. Only the GitHub address keeps the hyphen.

## Consequences

- One tree, one version, no fetch at run time.
- Installing copies the whole repository. The file count and `CHANGELOG.md` exceed the sizes at
  which Anthropic's directory asks for a manual review.
- A release moves one more version number, the plugin's.
- The plugin updates only the way in. Adopted repositories still hear about new versions through the
  npm package ([ADR-068](ADR-068-the-npm-package-is-the-only-update-channel.md)).

## Confirmation

`tree-check` fails when the plugin's `version` differs from `VERSION`.

## Revisit when

- The directory refuses the repository for its size. That reopens C, as a branch generated at
  release.
- Users ask for the daily skills without adopting. That reopens A.
