# Decision records: which are decisions, and how long they run

**Date:** 2026-12-23. **Status:** provisional - the verdicts were given by the agent, record by
record, and wait for the maintainer to read them.

Two questions were put to all 76 records. Is this a decision, with a fork somebody could have
taken the other way, or a rule that was written down as one? And can a reader finish it in about
a minute?

## Result

- **No record is a rule with no decision behind it.** Each one rejects at least one alternative
  that was really on the table. So no record changes state and none leaves the index.
  The closest calls are ADR-012, ADR-017, ADR-036, ADR-063 and ADR-066: each reads like a rule, and
  each still chose between that rule and something else.
- **59 records restated a rule that already lives somewhere else** - in `standard/SPEC.md`, a
  spec, a method page or a skill. Those records now keep the fork, the call, its cost and what
  reopens it, and link to the rule. **15 are a decision and nothing more.** Two are superseded
  and were left as written.
- **The directory went from 7,886 lines to about 4,650.** No live record is longer than 77 lines;
  the longest was 325. The target was 25 to 45 lines and most records sit at 50 to 70: seven
  headings and the metadata table take about 20 of those, and a further cut would have started
  removing parts of the decision.
- The record templates and the `adr-write` and `bdr-write` skills ask for the same shape.

## Rules that have no other home

The pass listed 14 statements as found only in their record. Each was then read against the place
it would naturally live. A statement moved when that place could carry it without asking anything
new of an adopter. It stayed when it is part of the decision, or when moving it would add a
requirement.

| Record | Statement | Outcome |
|---|---|---|
| ADR-007 | each non-trivial move gets a record naming the affected capability specs; the output includes a maintenance strategy | moved to `docs/method/adoption.md` |
| ADR-010 | enabling work goes in spec front-matter and reaches the tracker as a blocking story; cleanup verifies against the code | enabling work: already in `standard/specs/capability-spec.template.md`, the record now links to it; cleanup kept: part of the decision |
| ADR-025 | no version ranges anywhere; tags mark milestones and are never anchors for references | kept: this is the decision |
| ADR-030 | no skill aggregates assignees across sprints, so there is no per-person velocity | kept: a "we will not build this" |
| ADR-040 | a repository may declare `core` and carry extras; more than the profile asks is not drift | moved to `docs/method/adoption.md` |
| ADR-041 | no story points, no velocity as a commitment, no prescribed ceremony; a moved date leaves a record | moved to `docs/method/sprints-and-timeline.md` |
| ADR-044 | a unit's changelog lives in that unit's directory | kept: R18 does not say where, so moving it would add a requirement |
| ADR-057 | each marked artifact has its own backlog row | kept: the checks ask only that the named row exists |
| ADR-059 | `stack.md` and `layer2.md` have no guard, because both need an earlier aligned run | kept: the reason for the decision's scope |
| ADR-060 | a move that touches two work trees has no single owner and is refused | kept: part of the decision; the elicitation spec does not state it |
| ADR-064 | two guard exemptions for the job-story rule, stated only in a comment in `spec-structure.mjs` | moved to `docs/method/roles-not-personas.md` |
| ADR-065 | a section may have several declared headings; a declaration covers its own stream only | moved to `docs/method/working-language.md` |
| ADR-066 | a mirrored backlog writes the backlog row id into `Outcome`, not the tracker key | moved to `docs/method/discovery.md` |
| ADR-070 | an established tool that is the better check is adopted as a stack guard whose `requires` names it | kept: this is the decision, and the record is still Proposed |

## What the pass found beside the question

- **ADR-018** promised a check that rejects change-log sections in specs. No such check exists;
  its Confirmation now says so.
- **ADR-007**, **ADR-008** and **ADR-001** pointed their Confirmation at a skill or a flag that
  is gone. Each now names the check that does the job today, or says "review only".
- **ADR-044** claimed a worked monorepo example on a page that no longer has one.
- **ADR-005** said an update is planned from the manifest diff. `update-to-latest` has read that
  diff as an index since 2026-08-06, on purpose: it does not show what changed inside a file.
  ADR-052 then fixed the commit the file diff starts from. ADR-005 now carries a dated revision line.
- **ADR-043** and the `onboard.md` step of `align-to-standards` cover two answers to one intake
  question. A repository that takes the standard's mechanism gets pointer records to what its
  process decided. One that keeps its own process gets an exception and no pointer records. The
  step was older than the record and did not say so; it does now.

## Verdict per record

| Record | Verdict | Where its rule lives |
|---|---|---|
| [001](../decision-records/ADR-001-decision-record-policy.md) | decision; its rule lives elsewhere | R5; `docs/method/taxonomy.md` |
| [002](../decision-records/ADR-002-specs-by-capability.md) | decision; its rule lives elsewhere | R8; `standard/specs/README.md` |
| [003](../decision-records/ADR-003-specs-buildable-not-descriptive.md) | decision; its rule lives elsewhere | R9; `standard/specs/README.md` |
| [004](../decision-records/ADR-004-standard-decisions-by-reference.md) | decision | - |
| [005](../decision-records/ADR-005-align-engine-is-a-manifest.md) | decision; its rule lives elsewhere | `standard/standard.manifest.json`; `docs/method/self-verify.md` |
| [006](../decision-records/ADR-006-personas-are-a-validation-gate.md) | superseded | by ADR-064; left as written |
| [007](../decision-records/ADR-007-modernize-is-plan-then-refactor.md) | decision; its rule lives elsewhere | `docs/method/adoption.md` |
| [008](../decision-records/ADR-008-standard-repo-three-zones.md) | decision | - |
| [009](../decision-records/ADR-009-skills-lifecycle-vs-transition.md) | decision | - |
| [010](../decision-records/ADR-010-artifact-lifecycle-and-tracker.md) | decision; its rule lives elsewhere | R12-R15; `standard/specs/README.md`; `docs/method/tracking-work.md` |
| [011](../decision-records/ADR-011-one-standard-two-profiles.md) | decision; its rule lives elsewhere | R20; `docs/method/adoption.md` |
| [012](../decision-records/ADR-012-in-repo-instructions-are-the-source-of-truth.md) | decision; its rule lives elsewhere | R3; `standard/docs/conventions.md` |
| [013](../decision-records/ADR-013-spec-kit-is-an-engine-by-reference.md) | superseded | by ADR-015; left as written |
| [014](../decision-records/ADR-014-one-authored-tree.md) | decision | - |
| [015](../decision-records/ADR-015-spec-engine-extracted.md) | decision | - |
| [016](../decision-records/ADR-016-stacks-are-satellite-repos.md) | decision; its rule lives elsewhere | R20; `stacks.json` |
| [017](../decision-records/ADR-017-consumed-versions-pinned-exact.md) | decision; its rule lives elsewhere | R21; `standard/docs/PRINCIPLES.md` |
| [018](../decision-records/ADR-018-history-lives-in-the-changelog.md) | decision; its rule lives elsewhere | R4; `standard/specs/enforcement.md` |
| [019](../decision-records/ADR-019-lifecycle-procedures-are-agent-portable.md) | decision; its rule lives elsewhere | R22 |
| [020](../decision-records/ADR-020-intake-first-adoption.md) | decision; its rule lives elsewhere | R26; `docs/method/adoption.md` |
| [021](../decision-records/ADR-021-adoption-feeds-the-standard.md) | decision; its rule lives elsewhere | `CONTRIBUTING.md` |
| [022](../decision-records/ADR-022-stacks-linked-not-version-locked.md) | decision | - |
| [023](../decision-records/ADR-023-method-docs-live-beside-the-tree.md) | decision | - |
| [024](../decision-records/ADR-024-discovery-dossiers-beside-the-specs.md) | decision; its rule lives elsewhere | `docs/method/discovery.md` |
| [025](../decision-records/ADR-025-the-standard-is-living-latest-is-the-target.md) | decision | - |
| [026](../decision-records/ADR-026-rebase-merge-onto-a-linear-main.md) | decision; its rule lives elsewhere | R23; `standard/docs/conventions.md` |
| [027](../decision-records/ADR-027-the-database-schema-lives-in-the-repo-with-a-typed-twin.md) | decision; its rule lives elsewhere | R24 |
| [028](../decision-records/ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md) | decision; its rule lives elsewhere | `docs/method/sprints-and-timeline.md` |
| [029](../decision-records/ADR-029-measurement-forecasts-sizes-only-cold-start.md) | decision; its rule lives elsewhere | `standard/docs/backlog.md` |
| [030](../decision-records/ADR-030-the-current-holder-is-cycle-state-not-history.md) | decision; its rule lives elsewhere | `standard/docs/backlog.md`; the `sprint-open` skill |
| [031](../decision-records/ADR-031-one-domain-surface-first-urls.md) | decision; its rule lives elsewhere | `specs/web-surface/spec.md` |
| [032](../decision-records/ADR-032-re-entry-is-core-tracker-sync-is-an-extension.md) | decision; its rule lives elsewhere | `specs/spec-engine/spec.md`; `docs/method/tracker-sync.md` |
| [033](../decision-records/ADR-033-the-spec-loop-reads-the-decision-log-before-it-writes.md) | decision; its rule lives elsewhere | R6; `specs/spec-engine/spec.md` |
| [034](../decision-records/ADR-034-embargoed-work-is-a-private-mirror-not-an-exemption.md) | decision; its rule lives elsewhere | R3; `docs/method/security-baseline.md` |
| [035](../decision-records/ADR-035-maintained-release-lines-are-integration-targets.md) | decision; its rule lives elsewhere | R23, R18; `standard/docs/conventions.md` |
| [036](../decision-records/ADR-036-a-retired-spec-is-frozen-against-extension-not-against-correction.md) | decision; its rule lives elsewhere | `standard/specs/capability-spec.template.md` |
| [037](../decision-records/ADR-037-a-repo-may-register-more-than-one-stack.md) | decision; its rule lives elsewhere | R20; `specs/verify-engine/spec.md` |
| [038](../decision-records/ADR-038-adopted-percentage-is-structural-substance-is-judgment.md) | decision | - |
| [039](../decision-records/ADR-039-capabilities-whose-code-is-not-here.md) | decision; its rule lives elsewhere | R11; `standard/specs/enforcement.md` |
| [040](../decision-records/ADR-040-the-scale-profile-binds-on-reach-not-headcount.md) | decision; its rule lives elsewhere | R20; `docs/method/adoption.md` |
| [041](../decision-records/ADR-041-the-bounded-period-of-work-is-called-a-sprint.md) | decision; its rule lives elsewhere | `specs/work-sprints/spec.md` |
| [042](../decision-records/ADR-042-intake-is-a-required-artifact-not-a-performed-step.md) | decision; its rule lives elsewhere | R26; `standard/docs/adoption-intake.md` |
| [043](../decision-records/ADR-043-an-existing-decision-process-gets-an-exception-not-a-second-home.md) | decision; its rule lives elsewhere | the `align-to-standards` skill, `intake.md` |
| [044](../decision-records/ADR-044-r18-splits-by-publishable-unit-not-by-team.md) | decision; its rule lives elsewhere | R18 |
| [045](../decision-records/ADR-045-record-run-feeds-the-existing-corpus-consent-gated.md) | decision | - |
| [046](../decision-records/ADR-046-backlog-is-the-one-index-open-questions-and-ideas-get-a-type.md) | decision; its rule lives elsewhere | the header of `backlog.md` |
| [047](../decision-records/ADR-047-adoption-ping-is-informed-not-asked-and-minimal.md) | decision | - |
| [048](../decision-records/ADR-048-gate-artifacts-are-read-for-shape-not-presence.md) | decision; its rule lives elsewhere | R27; `docs/method/adoption.md` |
| [049](../decision-records/ADR-049-discovery-entries-are-typed-and-the-stamp-bounds-asking.md) | decision; its rule lives elsewhere | `docs/method/discovery.md` |
| [050](../decision-records/ADR-050-a-decision-record-must-name-what-would-reopen-it.md) | decision; its rule lives elsewhere | `standard/scripts/decision-records-check.mjs`; the `adr-write` skill |
| [051](../decision-records/ADR-051-closing-a-backlog-row-is-a-relocation-not-a-deletion.md) | decision; its rule lives elsewhere | `standard/docs/backlog.md`; `standard/docs/backlog-archive.md` |
| [052](../decision-records/ADR-052-alignment-tracks-a-provenance-commit-not-a-version-string.md) | decision; its rule lives elsewhere | the `update-to-latest` skill; `specs/verify-engine/spec.md` |
| [053](../decision-records/ADR-053-the-backlog-view-does-not-carry-the-archive.md) | decision; its rule lives elsewhere | `specs/dashboard/spec.md` |
| [054](../decision-records/ADR-054-asking-is-a-mechanism-with-provenance-not-an-instruction.md) | decision; its rule lives elsewhere | R28; `specs/elicitation/spec.md` |
| [055](../decision-records/ADR-055-the-adoption-close-runs-before-the-pull-request.md) | decision; its rule lives elsewhere | the `align-to-standards` skill, `steps.md` |
| [056](../decision-records/ADR-056-the-release-tag-is-made-by-ci-and-the-version-is-stated-once.md) | decision; its rule lives elsewhere | `CONTRIBUTING.md`; `.github/workflows/release-tag.yml` |
| [057](../decision-records/ADR-057-a-drafted-artifact-says-so-at-the-top.md) | decision; its rule lives elsewhere | `specs/elicitation/spec.md` |
| [058](../decision-records/ADR-058-one-marker-says-a-human-has-not-looked-yet.md) | decision; its rule lives elsewhere | `specs/elicitation/spec.md` |
| [059](../decision-records/ADR-059-landing-the-guard-is-a-mechanism-too-not-only-an-instruction.md) | decision; its rule lives elsewhere | R28; `specs/elicitation/spec.md` |
| [060](../decision-records/ADR-060-the-adoption-is-guarded-from-the-checkout-that-drives-it.md) | decision; its rule lives elsewhere | `specs/elicitation/spec.md` |
| [061](../decision-records/ADR-061-adopt-evidence-recommends-sending-and-consent-is-asked-once.md) | decision; its rule lives elsewhere | `specs/elicitation/spec.md` |
| [062](../decision-records/ADR-062-a-contributed-run-is-the-full-run-anonymised-or-nothing.md) | decision; its rule lives elsewhere | the `record-run` skill; `specs/elicitation/spec.md` |
| [063](../decision-records/ADR-063-an-accepted-record-must-say-how-it-is-kept.md) | decision; its rule lives elsewhere | the two record templates |
| [064](../decision-records/ADR-064-roles-modes-and-job-stories-replace-personas.md) | decision; its rule lives elsewhere | R10; `docs/method/roles-not-personas.md` |
| [065](../decision-records/ADR-065-a-decision-log-in-another-language-declares-its-required-headings.md) | decision; its rule lives elsewhere | `docs/method/working-language.md` |
| [066](../decision-records/ADR-066-every-discovery-entry-has-a-route.md) | decision; its rule lives elsewhere | `docs/method/discovery.md` |
| [067](../decision-records/ADR-067-an-npm-package-announces-new-versions.md) | decision; its rule lives elsewhere | `docs/method/self-verify.md` |
| [068](../decision-records/ADR-068-the-npm-package-is-the-only-update-channel.md) | decision; its rule lives elsewhere | `docs/method/self-verify.md` |
| [069](../decision-records/ADR-069-every-version-tag-gets-a-github-release.md) | decision | - |
| [070](../decision-records/ADR-070-core-guards-stay-self-contained-tools-come-through-a-stack.md) | decision; its rule lives elsewhere | R16; `specs/verify-engine/spec.md` |
| [071](../decision-records/ADR-071-self-verify-emits-json.md) | decision; its rule lives elsewhere | `specs/verify-engine/spec.md` |
| [072](../decision-records/ADR-072-no-generated-file-map-for-adopters.md) | decision | - |
| [073](../decision-records/ADR-073-conformance-is-drift-zero-the-percentage-summarises.md) | decision; its rule lives elsewhere | R16; `docs/method/self-verify.md` |
| [074](../decision-records/ADR-074-the-claude-code-plugin-is-this-repository.md) | decision | - |
| [075](../decision-records/ADR-075-nothing-is-sent-without-a-yes-to-what-is-sent.md) | decision; its rule lives elsewhere | the `align-to-standards` skill; `SECURITY.md` |
| [076](../decision-records/ADR-076-the-skills-rule-names-the-open-format.md) | decision; its rule lives elsewhere | R22 (accepted 2026-12-23, after this pass) |
