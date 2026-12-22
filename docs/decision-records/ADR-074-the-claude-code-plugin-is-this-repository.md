# ADR-074: The Claude Code plugin is this repository, and it carries only the way in

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-22 |
| **Author** | Łukasz Bodurka (drafted by the agent on the owner's instruction, awaiting ratification) |
| **Tags** | distribution, skills, plugin |

## Context

ADR-009 names plugin distribution as the event that reopens it: once skills can be installed,
perhaps nothing needs to ship in the tree. Claude Code users look for tools in plugin
directories, and this project cannot be listed in one without a plugin manifest.

## Options considered

- **A. Everything in the plugin.** The daily skills and the hooks install with it. An adopted
  repository then has every skill twice, or loses them for whoever has not installed the plugin,
  and the hooks would deny commands in repositories that never adopted anything.
- **B. A thin plugin that fetches the standard when it runs.** Small, but it runs content the
  directory never reviewed.
- **C. A separate plugin folder or branch holding a copy.** A second source for the tree, which
  ADR-014 removed.
- **D. The repository root is the plugin (chosen).** `skills/` already holds exactly the two
  transition skills, and `standard/` and `docs/method/` already sit where they read them from.

## Decision

D. `.claude-plugin/plugin.json` sits at the repo root and ships `align-to-standards` and
`record-run`. The plugin declares no hooks and no MCP servers. Lifecycle skills and guards still
land in the adopted repository, so ADR-009's split stands. `.claude-plugin/marketplace.json`
makes the repository installable without any third-party directory.

The plugin and its marketplace are both named `repositorystandards`, the name of the domain and the
npm scope. Only the GitHub address keeps the organisation's hyphen.

## Consequences

- One tree, one version, no fetch at run time.
- Installing copies the whole repository, including records and validation runs no plugin user
  needs. The file count and `CHANGELOG.md` are above the sizes at which Anthropic's directory asks
  for a manual review.
- A release has one more place to move: the plugin's `version`.
- The plugin updates the way in. An adopted repository still hears about new versions only
  through the npm package (ADR-068).

## Confirmation

`tree-check` fails when the plugin's `version` differs from `VERSION`.

## Revisit when

The directory refuses the repository for its size, or users ask for the daily skills without
adopting. The first reopens C as a branch generated at release, the second reopens A.
