# repository-standards - backlog archive

> Where a closed row from [`backlog.md`](backlog.md) goes
> ([ADR-051](docs/decision-records/ADR-051-closing-a-backlog-row-is-a-relocation-not-a-deletion.md)).
> The row moves at the release cut; its content moves first. `where` names what the content
> became, and that pointer is the whole purpose of the file - this archive holds the row and
> the pointer, never prose of its own. Grouped by release heading; if it outgrows one file,
> the headings are where it splits. Enforced by `standard/scripts/backlog-archive-check.mjs`.
>
> No surface in the dashboard reads this file, and that is a decision rather than an omission
> ([ADR-053](docs/decision-records/ADR-053-the-backlog-view-does-not-carry-the-archive.md)).

## 1.1.3 - 2026-12-23

| id | title | type | where |
|---|---|---|---|
| ADR-SCOPE-1 | Audit which records hold a decision and which hold a rule | task | [docs/audits/2026-12-23-decision-records-scope.md](docs/audits/2026-12-23-decision-records-scope.md) - a verdict per record; provisional, on the list in [docs/audits/2026-12-23-provisional-decisions.md](docs/audits/2026-12-23-provisional-decisions.md) |
| ADR-VOICE-1 | Cut each surviving record to what it decided, in a human voice | task | [docs/decision-records/README.md](docs/decision-records/README.md) - every live record cut to the fork, the call, its cost and what reopens it; `standard/.claude/skills/adr-write/SKILL.md` asks for that length |
| DASHBOARD-SCOPE-1 | The owner verifies the dashboard spec's scope and acceptance criteria | task | [specs/dashboard/spec.md](specs/dashboard/spec.md) - checked against the generator, marker removed; provisional, on the list in [docs/audits/2026-12-23-provisional-decisions.md](docs/audits/2026-12-23-provisional-decisions.md) |
| SKILL-EVAL-1 | Decide whether a single skill's value gets measured, or only an adoption run's | task | [docs/validation/README.md](docs/validation/README.md) - "Why no single skill is measured" |
| SKILL-PORT-1 | Decide whether R22 should name the open format instead of one client's directory | task | [docs/decision-records/ADR-076-the-skills-rule-names-the-open-format.md](docs/decision-records/ADR-076-the-skills-rule-names-the-open-format.md) - accepted; the rule is in `standard/SPEC.md` |

## 1.1.2 - 2026-12-23

| id | title | type | where |
|---|---|---|---|
| AUDIT-1 | A human reviews the whole audit - both passes and the challenge to the product's assumptions | task | [docs/audits/2026-12-22-full-audit.md](docs/audits/2026-12-22-full-audit.md) - read and accepted by the maintainer on 2026-12-23, the provisional decisions included; what stays open is listed there once |
| STACK-OFFER-2 | The Layer 2 offer is a declared point, its own question, and a visible landing | task | `standard/.claude/elicitation/points.json` - the stack offer is a declared point asked as its own round |
| DISCO-1 | Deploy tail: listings | task | `.github/workflows/pages.yml` - the site half shipped; the listings half is the `DISCO-5` row in [backlog.md](backlog.md) |
| SUCCEED-1 | Claim succession from repolinter, which was this project's closest predecessor and is now archived | task | [docs/method/from-repolinter.md](docs/method/from-repolinter.md) - mapping, migration and the differentiation paragraph |
| CYCLE-6 | The dashboard gets a capability spec | task | [specs/dashboard/spec.md](specs/dashboard/spec.md) - the dashboard has its capability spec and left `$unclaimed` |
| GUARD-HOLE-1 | Four holes in the shipped PreToolUse guards, found by an adopter working under them | bug | `standard/scripts/verifyAgentGuards.sh` - each hole closed in `standard/.claude/hooks/` with a case in both directions |
| FIELD-1 | Run the standard against three real repositories | task | [docs/validation/ai-prompting/runs/2026-08-06-r-field2.json](docs/validation/ai-prompting/runs/2026-08-06-r-field2.json) - the unregistered-stack leg, beside the two other field records in that folder; written up in [docs/case-studies/brownfield-adoption.md](docs/case-studies/brownfield-adoption.md) |
| ADOPT-DEFAULTS-1 | Three shipped defaults a private repo had to except | task | [skills/record-run/SKILL.md](skills/record-run/SKILL.md) - the skill left the shipped tree; the other two defaults changed in `standard/` |
| ADOPT-CITE-1 | A record id in a shipped file resolves against the adopter's index, not ours | task | [standard/docs/conventions.md](standard/docs/conventions.md) - the qualified spellings, held by `tools/prose-check.mjs` |
| SKILL-BUDGET-1 | The router and two spec-loop skills are over the format's instruction budget | task | `tools/skill-format-check.mjs` - `KNOWN_OVER` is empty, so a skill over the budget fails the gate |
| UPSTREAM-1 | Upstream cherry-pick check at release | task | [ATTRIBUTIONS.md](ATTRIBUTIONS.md) - names the range last read; the scan is a release step in [CONTRIBUTING.md](CONTRIBUTING.md) |
| EXHIBIT-1 | An adoption you can point at | task | [docs/case-studies/brownfield-adoption.md](docs/case-studies/brownfield-adoption.md) - the before/after with its limits first; [PRODUCT.md](PRODUCT.md) says how each KPI is observed |
| STACK-ALIGN-1 | The node satellite aligns to Layer 1 | task | [docs/decision-records/ADR-025-the-standard-is-living-latest-is-the-target.md](docs/decision-records/ADR-025-the-standard-is-living-latest-is-the-target.md) - the node repository carries the version file, the manifest copy and AGENTS.md |
| MAP-1 | Decide whether an adopted repo gets its own generated file map | task | [docs/decision-records/ADR-072-no-generated-file-map-for-adopters.md](docs/decision-records/ADR-072-no-generated-file-map-for-adopters.md) - decided: not shipped |
| STACK-SITE-1 | This repo's CI never builds a stack's site | task | `tools/stack-site-test.mjs` - builds a stack's site with the real generator in the site gate |
| CI-ORDER-1 | A failing gate in CI hides every gate after it | task | `tools/gates.yml` - CI runs the one runner, which runs every step |
| NEEDS-REVIEW-1 | The shipped tree writes the marker | task | [standard/.claude/elicitation/README.md](standard/.claude/elicitation/README.md) - names the marker, its line and its fields |
| NEEDS-REVIEW-2 | The checks read the marker | task | `standard/scripts/self-verify.mjs` - counts the markers beside the percentage |
| NEEDS-REVIEW-3 | The dashboard shows what waits on a human | task | [specs/dashboard/spec.md](specs/dashboard/spec.md) - the Needs review section |

## 1.0.38 - 2026-12-21

| id | title | type | where |
|---|---|---|---|
| LATEST-1 | Ship the update-notification channel | task | [docs/decision-records/ADR-068-the-npm-package-is-the-only-update-channel.md](docs/decision-records/ADR-068-the-npm-package-is-the-only-update-channel.md) - shipped as the npm package `@repositorystandards/core` with `npx repository-standards check`; the watch workflow this row built is removed |
| NPM-CHANNEL-1 | npm as a channel | open-question | [docs/decision-records/ADR-068-the-npm-package-is-the-only-update-channel.md](docs/decision-records/ADR-068-the-npm-package-is-the-only-update-channel.md) - answered yes; the open-question file is deleted, its deliberation stays in git history |
| STAYING-CURRENT-1 | Staying current | open-question | [docs/decision-records/ADR-068-the-npm-package-is-the-only-update-channel.md](docs/decision-records/ADR-068-the-npm-package-is-the-only-update-channel.md) - the version-vs-main gap closed once every merged pull request cuts and publishes a version; the open-question file is deleted |
| NPM-UPDATE-1 | The standard as an npm package, so the dependency bot announces new versions | idea | [docs/decision-records/ADR-067-an-npm-package-announces-new-versions.md](docs/decision-records/ADR-067-an-npm-package-announces-new-versions.md) - graduated: published, and the only update channel since ADR-068 |

## 1.0.2 - 2026-09-02

| id | title | type | where |
|---|---|---|---|
| COUPLING-VERSION-1 | Bumping the version stops tripping the coupling guard | task | [docs/decision-records/ADR-056-the-release-tag-is-made-by-ci-and-the-version-is-stated-once.md](docs/decision-records/ADR-056-the-release-tag-is-made-by-ci-and-the-version-is-stated-once.md) - closed by the second of the row's two routes: the version string stopped living inside coupled code, rather than the guard learning to tell it apart from behaviour |

## 0.9.17 - 2026-08-19

| id | title | type | where |
|---|---|---|---|
| ARCHIVE-VIEW-1 | Decide where a relocated backlog row resurfaces in the view | task | [docs/decision-records/ADR-053-the-backlog-view-does-not-carry-the-archive.md](docs/decision-records/ADR-053-the-backlog-view-does-not-carry-the-archive.md) - no surface, at either profile |
