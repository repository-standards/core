# repository-standards - backlog

> The standard's **own** backlog, dogfooding [`standard/docs/backlog.md`](standard/docs/backlog.md).
> A working doc in the repo-own zone - the same role `PRODUCT.md` plays. Ordered by
> risk x leverage; an item leaves only when its **definition of done** is met. Feeds:
> this repo's roadmap ([`PRODUCT.md`](PRODUCT.md)), spec deltas, and code<->spec drift.
>
> One table for everything currently live in this repo - build work, standing doubts and
> unapproved features - distinguished by `type`, so the dashboard's Backlog tab shows all of
> it. Decision records (ADR/BDR) stay separate: a record is a fork already taken; these rows
> are not. See
> [ADR-046](docs/decision-records/ADR-046-backlog-is-the-one-index-open-questions-and-ideas-get-a-type.md).

**`type`**: `task` (default, and every row below that omits history is one) / `bug` /
`open-question` / `idea`.

**Status, per type:**

- `task` / `bug`: `todo` / `doing` / `blocked` / `done`. A `done` row leaves this file at the
  release cut - relocated, not deleted: its finding goes to a record, a spec or a dossier
  (a finding that closes off a design is a decision, so it carries a reopen trigger),
  what shipped goes to the changelog, and the row itself moves to `docs/backlog-archive.md`
  carrying a pointer to where its content went
  ([ADR-051](docs/decision-records/ADR-051-closing-a-backlog-row-is-a-relocation-not-a-deletion.md),
  enforced by `standard/scripts/backlog-archive-check.mjs`).
- `open-question`: `open` (nothing decided yet) or `decided` (a decision stands - and stays
  open to a better one; that is the type's permanent condition, not a completion state). How
  strong the standing answer is lives in the row's `why`, not in a third status value.
- `idea`: `idea` -> `exploring` -> `approved` | `parked` | `dropped`, then `graduated` once an
  approved idea has a backlog intent, a spec and records of its own.

Full deliberation for an `open-question` or `idea` row - options weighed, related records, who
it serves - stays in its own file under [`docs/open-questions/`](docs/open-questions/) or
[`docs/ideas/`](docs/ideas/); the row here is the index entry, not the whole argument.

**Column exemption, stated rather than silent.** The shipped format
([`standard/docs/backlog.md`](standard/docs/backlog.md)) also carries `cap`, `persona` and
`owner`, and the shipped `add-to-backlog` skill refuses a row without them. This repo runs
the shorter shape on purpose: it has one contributor, so `owner` is always the same person,
and its work is the standard itself rather than a product with capabilities - `cap` would be
`-` on every row and `persona` would be `Standard-bearer Staszek` on nearly all of them.
Three columns that never vary are noise, not traceability. This is the same class of
exemption as the one [`AGENTS.md`](AGENTS.md) records for the alignment record: written down,
because an undeclared divergence from your own shipped format is indistinguishable from
having forgotten it. The reverse also holds: `type` is an **addition** beyond the shipped
column set, not part of R15's mandated shape - `standard/scripts/generate-dashboard` reads it
as optional and defaults any row without one to `task`, so an adopter's unmodified
`backlog.md` renders exactly as it does today.

## Epic: Full audit 2026-12-22 - first in the order: a human reads it before anything else is built

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|
| REVIEW-PROVISIONAL-1 | task | The maintainer reads the decisions taken without him | on 2026-12-23 the open audit items, the dashboard spec check, the rules with no home and the `node` leftovers were decided and done on his instruction to finish and hand back the calls; a call nobody reads back is a call nobody made | every numbered line in [`2026-12-23-provisional-decisions.md`](docs/audits/2026-12-23-provisional-decisions.md) is confirmed or reversed, and the open points at its end each get a row or a no | todo |

## Epic: Layer 2 - Node/TS stack

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|
| STACK-LIFE-1 | open-question | Whether a stack ships procedures or only data | Layer 1 ships 19 lifecycle skills; Layer 2 ships four data files and none. Adoption is covered (thinly - `stack.md` is 41 lines), but a technology's **recurring** work has no home at all: adding a dependency under R21's pin-plus-cooldown rule, a framework major, a new test tier, a migration. `stack.manifest.json` is the core manifest's schema, so a stack **can** already ship `.claude/skills` entries - the mechanism is latent and undocumented, which is how the second stack ends up doing it differently. Full deliberation, including the four unanswered sub-questions, in [`stack-lifecycle-skills`](docs/open-questions/stack-lifecycle-skills.md) | a decision recorded either way, covering: ship-vs-stay against ADR-009, how two skill families stay discriminable in one namespace, who owns the R22 port, and which side wins when `AGENTS.md` merges. **Gated on STACK-ALIGN-1**: the Layer 2 path has never executed on any repo, so the recurring work has not been observed yet and inventing skills for it now would be armchair design | decided (provisional 2026-12-23, [list](docs/audits/2026-12-22-full-audit.md#provisional-decisions-2026-12-23)): a stack ships data only until a second stack exists; the latent skills mechanism stays undocumented |
| STACKS-2 | task | Second stack repo proves the registry model | one technology in stacks.json proves nothing about the seam; a second (Python, evidence-gated) must land as one new repo + one registry line with the core untouched | new repo repository-standards-python + registry entry; core diff = 1 line; still gated on a real evidence repo | blocked - waits for a real evidence repo on a second technology; nothing to build until one exists (provisional 2026-12-23, [list](docs/audits/2026-12-22-full-audit.md#provisional-decisions-2026-12-23)) |

## Epic: Discoverability - AI agents recommend it

When someone asks their AI agent how to organize or run a repo, the agent should
surface this standard. Being good is not enough; it has to be *found* by the tools
people now ask first.

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|
| DISCO-3 | task | Publish the posts (owner) | LLMs learn from and cite public writing; the queries "how to keep docs/specs/decisions in-repo, agents-first" should resolve here | three posts publish-ready in the owner's private space, CTAs wired to the repo, then the owner's publish click on their channels - the only physically external action in the epic. **Unverified 2026-08-09**: no `posts/` folder currently exists under the owner's private tracking space, so it is unclear whether drafts exist, were lost in an unrelated cleanup the same day, or this row assumed content that was never written. Needs the owner to confirm before this can move | blocked - publishing is the owner's click and no draft is in this repository (provisional 2026-12-23, [list](docs/audits/2026-12-22-full-audit.md#provisional-decisions-2026-12-23)) |
| DISCO-5 | task | Name the channels, because "submit the listings" is not a task anyone can pick up | `DISCO-1` has said "awesome-lists, the AGENTS.md ecosystem, registries" since it was written, which is a category, not an address, and it has stayed `doing` because nobody can tell when it is finished. Surveyed 2026-08-19 against the GitHub API: **six channels need nothing this project does not already have** - repo topics (today `specification-driven`, which is not the term the field uses; `spec-driven-development` and `agentic-coding` are), `Engineering4AI/awesome-spec-driven-development` (247 stars, a plain PR, no star minimum), `walkinglabs/awesome-harness-engineering`, the Claude Code plugin marketplace (2,281 plugins, a console form), `hesreallyhim/awesome-claude-code` (52,603 stars, **issue form only, PRs are rejected**, needs 14 days of age and active development - both met), and `directory.llmstxt.cloud`. The one worth doing first is the least obvious: `github/spec-kit` is GitHub-owned at 130,239 stars and carries three community catalogs that are *files you send a PR to*, one of which merged entries as recently as 2026-08-18, and `adrkit` got into it **at two stars** - so the bar is a working thing and a link, not popularity, which is the only bar this project could clear today at three | each channel either submitted or struck with the reason recorded, so the row can finish. `DISCO-1`'s DoD replaced by this enumeration rather than left as a category. Not measured by traffic - measured by a fresh agent, asked the target questions with no prior context, naming the project | blocked - every remaining submission is a public post under the owner's name and waits on the owner's yes (provisional 2026-12-23, [list](docs/audits/2026-12-22-full-audit.md#provisional-decisions-2026-12-23)) |
| DISCO-6 | open-question | Whether "no tags until 1.0" should yield to the channels that require a published Release | Decided (Proposed, awaiting ratification): every version tag gets a GitHub Release, created by `release-tag.yml` - [ADR-069](docs/decision-records/ADR-069-every-version-tag-gets-a-github-release.md). Zero Releases existed while tags did, which closed the Actions Marketplace and spec-kit's catalogs | a decision recorded either way. Keeping the policy means naming, in the open question, which channels are being given up for it and until when, so the cost is visible rather than discovered later. Yielding means deciding what a pre-1.0 Release asserts, since the whole point of withholding tags was that nothing here is stable yet - a Release that promises stability the standard does not have is worse than no Release | decided |
| DISCO-4 | task | Instructional videos for using the standard | proposed by Andrii S. and endorsed by the owner. Everything this project ships is read: a spec page, a method doc, a skill description. Nothing shows the loop *moving* - and the loop is the product. A reader deciding whether to adopt has to assemble the motion in their head from static pages, which is the highest-friction step in the funnel and the one `DISCO-1`'s listings and `DISCO-3`'s posts both dead-end into | a short series, each video one real run against a real repo rather than slides: adoption end to end (the `FIELD-1` run is already a working script - drift 14 to drift 0 on somebody else's repo), the feature loop (specify -> clarify -> plan -> implement -> reconcile), and what a guard actually does when it fires. Recorded, not staged - a rehearsed take of a real session, so the failures that show up stay in. Linked from the README and the site | blocked - a recording of a real run needs the owner at the keyboard (provisional 2026-12-23, [list](docs/audits/2026-12-22-full-audit.md#provisional-decisions-2026-12-23)) |

## Epic: Stand on the tools that already do this

Surveyed 2026-08-19 across the repo-policy, linting and supply-chain ecosystems. Two findings
shape every row here. The first is in this project's favour and is worth stating plainly
because it is the whole differentiator: **no policy engine in the field can assert that a
required file exists.** Conftest carries no filesystem awareness and Semgrep has no
"must exist" primitive, so the entire ecosystem finds bad things inside documents and none of
it checks that the good things are in the tree. The second cuts the other way: several
shipped guards re-implement, worse, a tool that thousands of repos already run, and every one
of those re-implementations is a maintenance debt this project pays alone. The rule that
settles both is the one this standard already applies to adopters - state the requirement,
do not own the checker.

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|
| DELEGATE-1 | open-question | Whether a shipped guard should delegate to the established tool instead of re-implementing it | Decided (Proposed, awaiting ratification): core guards stay self-contained, an established tool enters through a stack guard with `requires`, and its absence is `CHECK NOT RUN`, never a silent pass - [ADR-070](docs/decision-records/ADR-070-core-guards-stay-self-contained-tools-come-through-a-stack.md) | a decision recorded either way, applied consistently rather than tool by tool, and covering the seam that decides it: what `self-verify` reports when a delegated tool is absent. Silent pass turns the drift number into a lie in exactly the repos least likely to notice, so absence has to be either drift or a declared exception, and whichever it is has to be the same answer for all five | decided |
| EMIT-1 | open-question | Whether the drift number leaves this repo in a format another tool can read | Decided (Proposed, awaiting ratification): `self-verify --json` is the machine-readable verdict; SARIF, a manifest JSON Schema and Gemara wait for a consumer - [ADR-071](docs/decision-records/ADR-071-self-verify-emits-json.md) | a decision recorded either way. Adopting means picking which format leads and accepting that an emitted format is a compatibility surface with its own breakage rules, on a project that has not yet published a single Release. Declining means saying where a fleet owner is expected to get the number from instead, since `docs/` and a terminal are not an integration | decided |

## Epic: The decision log says less and still says it

The log is load-bearing, not archive: [ADR-033](docs/decision-records/ADR-033-the-spec-loop-reads-the-decision-log-before-it-writes.md)
has the spec loop read it before it writes, and `discovery-digest` greps every record's
`## Revisit when`. Both assume records get read. Measured 2026-08-14: 51 records, 5,414
lines, median 97 and 25 of them over 100, against a shipped template of 66. Two distinct
problems - some of the content is not a decision at all, and the content that is a decision
is buried in prose no human would have written.

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|
| ADR-SCOPE-1 | task | Audit which records hold a decision and which hold a rule | a record exists to fix a fork that was taken; a rule belongs in the spec and a practice belongs in method guidance. 25 of the 51 records name a numbered rule, and where the rule text lives in `standard/` too, the record restates it - two homes for one statement, which is exactly the drift `spec-guard` exists to stop everywhere else. The reader pays for it twice: the log is longer than the decisions in it, and a rule found in a record may be the stale copy | a verdict per record - stands as a decision / its normative content moves to the spec or to method guidance and the record keeps only the fork / it was never a decision. Numbers are gapless and never reused ([ADR-001](docs/decision-records/ADR-001-decision-record-policy.md)), so the third verdict needs a named state and a line in the README table, not a deleted file; `Superseded` already covers a decision replaced by another and does not fit content that was never one. The moves land as spec or guidance edits in the same PR as the record edit, so neither half is homeless in between | done - provisional, for the maintainer's read: every record got a verdict and none is a rule with no decision behind it, so none changes state; 59 link to the rule they used to restate. [`2026-12-23-decision-records-scope.md`](docs/audits/2026-12-23-decision-records-scope.md) |
| ADR-VOICE-1 | task | Cut each surviving record to what it decided, in a human voice | they were drafted with an agent and read like it: context restated that the linked spec already carries, options argued past the point of decision, consequences enumerated for completeness rather than because anyone will act on them. The longest is 310 lines. Length is not a style complaint here - a record nobody finishes is a record the loop reads and the human does not, and `discovery-digest` is then checking new material against text that has stopped being reviewed | every surviving record reads in about a minute: the fork, the call, what it costs, what would reopen it - each stated once, no reconstruction of the discussion. Concrete over general throughout; a number where there is a number. **The template and `adr-write` get the same cut in the same PR** - both ship to adopters, so trimming 51 files while the generator that wrote them stays unchanged exports the problem and regrows it here by the next record | done - provisional: 74 records cut (7,886 lines to about 4,650, longest 77); most land at 50-70 lines, above the 25-45 aimed for. Templates, `adr-write` and `bdr-write` ask for the same shape |

## Epic: The profile split earns the weight the docs put on it

The pitch that a small project carries much less rests on one flag. What the flag actually
moves is a small set of manifest entries - the count is declared in
[`docs/facts.json`](docs/facts.json) and named in the picker - and until 2026-08-07 the
picker described a different set.

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|
| PROF-3 | task | Decide whether more of the tree belongs to `scale` | the measurement is the finding: a tenth of the entries and two rule clauses separate the profiles, so "a small team carries much less" rests on very little. PROF-2 made the docs say that plainly rather than move entries, because nothing observed so far says which way they should move - and moving one changes what every adopter at that profile owes. The standing doubt this would settle is tracked as `PROFILES-1` below; this row is the evidence-gathering work that could answer it | an adoption by a repo with **two to five people**, recorded in `docs/validation/runs/`, answering which scale entries felt like ceremony and which core entries felt like coordination work the repo did not need; then a decision either way - entries move profile with the delta measured, or the split is confirmed as it stands and [`docs/open-questions/profiles.md`](docs/open-questions/profiles.md) records why that size is right. Not closable from this desk: every field run inferred its profile from committer counts and the smallest team any of them records is 38 authors, so the range this decides hardest has never been observed | blocked - gated on a 2-5 person adoption, which no run in the suite is; the split stands as it is until one exists (provisional 2026-12-23, [list](docs/audits/2026-12-22-full-audit.md#provisional-decisions-2026-12-23)) |

## Epic: Work sprints - the repo answers "when will this land"

Designed in [ADR-028](docs/decision-records/ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md);
the name was resolved in [ADR-041](docs/decision-records/ADR-041-the-bounded-period-of-work-is-called-a-sprint.md)
(`sprint`, per team - tracked as the standing doubt [`WORK-PERIODS-1`](#epic-open-questions)
below, since a resolved open question stays open to a better answer rather than closing like a
finished task). **All four shipped on 2026-08-02.** The capability spec was written before the
code, as the record said it would be - though by hand rather than through `/spec-specify`,
which is worth saying plainly: the experiment of running the loop on its own features was only
half done, and the half that was skipped is the half that would have tested the loop.

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|
| DASHBOARD-SCOPE-1 | task | The owner verifies the dashboard spec's scope and acceptance criteria | `specs/dashboard/spec.md` was retrofitted from the shipped generator, and its scope (`spec.scope`) and acceptance criteria (`spec.acceptance`) were suggested by the agent that wrote it and accepted for later verification - provisional, so the spec opens with the review marker until a person has read them | the owner has read the scope and the acceptance criteria, corrected what is wrong, and the review marker is removed from the spec | done - provisional, for the maintainer's read: every scope and acceptance statement was checked against the generator and holds, the detail sections were corrected, and the marker is gone; the spec stays `in-refinement` until he reads it. [`specs/dashboard/spec.md`](specs/dashboard/spec.md) |

## Epic: Evidence - does any of this survive contact with a real repo

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|

## Epic: The shipped skills conform to the format they claim

[`ATTRIBUTIONS.md`](ATTRIBUTIONS.md) now states in public that every skill this project ships
is a conforming Agent Skill. Two places where that claim is thinner than the sentence, and one
where the rule behind it still describes a world with only one client in it.

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|
| SKILL-EVAL-1 | task | Decide whether a single skill's value gets measured, or only an adoption run's | [`docs/validation/`](docs/validation/README.md) measures whether a run against a repo went well; nothing measures one skill. The format's own guidance is specific about both halves this project currently asserts: a `description` carries the entire trigger and its accuracy is testable (a labelled query set, repeated runs, a train/validation split), and a skill's value is the delta between doing the task with it and without it. It also bears on the fixture repositories being designed for adoption regression - the same fixtures would carry the with-skill and without-skill runs, so deciding this late means building them twice | a decision recorded either way. Adopting means a per-skill eval set, a baseline run, a home for both, and the recurring cost named up front - every skill, every release, on a corpus that has to stay honest. Declining means [`docs/validation/README.md`](docs/validation/README.md) says why the adoption run is the level this project measures at, so the omission reads as a choice rather than an oversight | done - provisional: declined. The adoption run stays the unit measured; why, and what reopens it, is in [`docs/validation/README.md`](docs/validation/README.md) |
| SKILL-PORT-1 | task | Decide whether R22 should name the open format instead of one client's directory | the rule names `.claude/skills/` as the reference implementation and requires a **strict and complete port** to the agent's own mechanism otherwise, with a partial port counted as drift. That framing predates the format being an open standard. For any agent that reads it - and several dozen products do - there is nothing to port: the same unchanged directory under `.agents/skills` is the whole of it, and the rule currently makes adopters believe they owe a translation they do not. The counter-argument is that a rule naming an external standard inherits that standard's stability, and this one is barely a year old with its long-term stewardship still unsettled | a decision recorded either way, and if it changes the rule, an ADR - this relaxes an obligation adopters may already have paid, so it is contestable by anyone who did the port. Either outcome must say what `self-verify` accepts, since it already accepts the ported location and would now be accepting a format claim rather than a path | done: ADR-076 accepted by the maintainer on 2026-12-23 and R22 names the open format. `self-verify` is unchanged - it already takes `.agents/skills` and checks the procedures by name |

## Epic: Deferred by the one-tree restructure

The collapse to a single authored `standard/` tree deliberately left several threads for
later - all demand-driven, none blocking a release.

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|
| OPS-1 | task | Operate-cluster depth | the standard covers deciding and building deeply; the operate side (runbooks, postmortems) is named but thin | templates for runbooks and postmortems, added when the first adopter asks for them - evidence over speculation, same bar as Layer 2 | blocked - the postmortem template shipped 2026-08-01; anything further waits for an adopter to ask (provisional 2026-12-23, [list](docs/audits/2026-12-22-full-audit.md#provisional-decisions-2026-12-23)) |

## Epic: Adoption leaves the human work visible

ADR-057, revised by ADR-058: an artifact written under `suggest` or `stub` opens with
`[NEEDS REVIEW]`, naming a backlog row - and, where nothing was written, what the file
should contain; a drafted decision record stays `Proposed`; the marker leaves in the
commit that verifies the content. The percentage does not move - the tree gains a second
number, what still waits on a person.

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|

## Epic: Open questions

Standing doubts, not build tasks. Each row states the decision in force (or that there is
none) in `why`, and the doubt a challenger would have to answer in `DoD`. One file per topic
under [`docs/open-questions/`](docs/open-questions/) carries the full argument, including an
**Options weighed** section where real deliberation happened - read it before arguing from
scratch. Status is `open` or `decided`; a `decided` row is never finished in the task sense,
it stays open to a better answer, permanently - that openness is the type's point, not a gap
in it. Stack-pick doubts (Better Auth, CSS Modules vs Tailwind) moved with Layer 2 to
[repository-standards/node](https://github.com/repository-standards/node)'s DECISIONS - the
stack owns its own doubts now. (`STACK-LIFE-1` above is also an open question; it stays in the
Layer 2 epic because it already had a native backlog home before this list existed.)

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|
| CONFORMANCE-1 | open-question | Conformance: threshold or degree | Decided (Proposed, awaiting ratification): drift 0 is the threshold, the percentage a summary - [ADR-073](docs/decision-records/ADR-073-conformance-is-drift-zero-the-percentage-summarises.md) | the doubt the question carried is answered in the record; the question file is deleted, its deliberation stays in git history | decided |
| ONE-TREE-1 | open-question | One authored tree | Decided: ADR-014 - single `standard/` tree, no source/dist split | the doubt: template shells and read-as-is docs mix in one tree. [`one-tree`](docs/open-questions/one-tree.md) | decided |
| RULE-COUNT-1 | open-question | How many rules | Decided: SPEC.md, the numbered rules on one page | the doubt: the count is past the top of the winners' range and only grew; some rules bundle several MUSTs. [`twenty-rules`](docs/open-questions/twenty-rules.md) | decided |
| STACKS-SATELLITE-1 | open-question | Stacks as satellite repos | Decided: ADR-016 - one repo per technology + registry | the doubt: two repos to run; registry is a solo-merge gate. [`stacks-satellite`](docs/open-questions/stacks-satellite.md) | decided |
| GENESIS-1 | open-question | Genesis history for the org move | Decided: clean-slate, curated commit sequence, honest dates | the doubt: narrative order vs the record of what really happened. [`genesis-history`](docs/open-questions/genesis-history.md) | decided |
| ENGINE-CHERRYPICK-1 | open-question | Engine cherry-pick | Decided: ADR-015 - prompts are ours; upstream read at release | the doubt: five prompts could quietly fall behind upstream - the mitigation is `UPSTREAM-1`'s per-release scan, not a structural fix. [`engine-cherry-pick`](docs/open-questions/engine-cherry-pick.md) | decided |
| SKILL-COUNT-1 | open-question | Shipped skills | Decided: discriminability is the constraint, not the count - 21 ship today, reported rather than budgeted. A skill earns its place when its description names a situation no other one names | the doubt: every miss so far was a description that named no situation, and every fix was rewriting one with the count untouched - so nothing has yet tested whether the count can be the cause. It would take a miss that sharpening two descriptions cannot separate. (The drift risk across the four authoring skills is `AUTHORING-SKILLS-1` below, not this row.) [`shipped-skills`](docs/open-questions/shipped-skills.md) | decided |
| OWN-SPECS-1 | open-question | The repo specs its own tooling | Decided: the repo's own tooling gets buildable capability specs - five in `specs/` today, and `CYCLE-6` above is a sixth | the doubt: specs for small scripts risk documentation theatre. [`own-specs`](docs/open-questions/own-specs.md) | decided |
| FOLDER-READMES-1 | open-question | Folder self-description | Decided: the manifest says *what it is* (map generated from it); a folder README says only *what goes in here* | the doubt: nothing checks that a README stays in its lane. (That an adopted repo gets no map is now deliberate: ADR-072.) [`folder-readmes`](docs/open-questions/folder-readmes.md) | decided |
| CHECKLIST-NAME-1 | open-question | `checklist.md` as the name | Decided: `docs/method/checklist.md` | the doubt: "checklist" undersells the paved-road defaults. [`checklist-name`](docs/open-questions/checklist-name.md) | decided |
| TRACKER-HISTORY-1 | open-question | Work history in the tracker | Decided: ADR-010 - repo holds intents, tracker holds history | the doubt: kills in-repo who-did-what; regulated shops may object. [`tracker-history`](docs/open-questions/tracker-history.md) | decided |
| DEFAULT-TRACKER-1 | open-question | GitHub Issues as default tracker | Decided: ADR-010 - free wins; Jira/Linear adapters | the doubt: weakest PO experience of the three. [`default-tracker`](docs/open-questions/default-tracker.md) | decided |
| STATUS-FRONTMATTER-1 | open-question | Spec Status in front matter | Decided: the clarify gate flips it mechanically | the doubt: status exists in two places once a tracker mirrors it. [`status-frontmatter`](docs/open-questions/status-frontmatter.md) | decided |
| IDEAS-SLUGS-1 | open-question | Ideas are slugs | Decided: `docs/ideas/<slug>.md`, never numbers | the doubt: slugs are wordier and renames break links. [`ideas-slugs`](docs/open-questions/ideas-slugs.md) | decided |
| PROFILES-1 | open-question | Core and scale profiles | Decided: ADR-011 + ADR-040 - one repo, two profiles, triggered by reach | the doubt: the split may be too weak to carry the weight - 9 entries and two rule clauses; an `audit` third profile still looms. `PROF-3` above tracks the adoption that could answer it; this row is the standing doubt itself. [`profiles`](docs/open-questions/profiles.md) | decided |
| PERSONAS-GATE-1 | open-question | The role gate as a hard gate | Decided: gate is core, roster is scale; roles replaced personas (ADR-064) | the doubt: ceremony for solo tools, and whether job stories pay for themselves when the only role is the author. [`personas-gate`](docs/open-questions/personas-gate.md) | decided |
| DOCS-FUNNEL-1 | open-question | One source, two surfaces | Decided: docs site renders the same md agents read | the doubt: in-place READMEs may not sequence into a learning path. [`docs-funnel`](docs/open-questions/docs-funnel.md) | decided |
| CASE-ANON-1 | open-question | Case-study anonymization | Decided: describe the situation, never the company | the doubt: the identifiability line is unwritten judgment. [`case-anonymization`](docs/open-questions/case-anonymization.md) | decided |
| REBASE-MERGE-1 | open-question | Rebase-merge as the paved road | Decided: ADR-026 - linear `main`, rebase-merge, squash as the alternative | the doubt: squash asks less and delivers most of it; the option that wins on merits is missing from GitHub. [`rebase-merge`](docs/open-questions/rebase-merge.md) | decided |
| WORK-PERIODS-1 | open-question | What to call a bounded period of work | Decided: ADR-041 - `sprint`, per team, several in parallel; `cycle` was tried first (ADR-028) and lost to use | the doubt: the borrowed word arrives carrying points and velocity, which the record has to deny in one place. This entry has already been overturned once, which is its own argument for staying open rather than closing. [`work-periods`](docs/open-questions/work-periods.md) | decided |
| AUTHORING-SKILLS-1 | open-question | Skills that co-author a document | Decided: one per document type - `adr-write`, `bdr-write`, `product-write`, `personas-write`. All four shipped 2026-08-02; the count objection fell away once the ceiling was measured rather than assumed (`SKILL-COUNT-1` above) | the doubt: four sibling files can drift apart - this repo did it four times in one day with four copies of one command list. Weaker than it sounds, and the distinction is the point: those copies restated a single fact, so any divergence was a defect by definition, while four question sets restate nothing and may legitimately differ. Settled by an actual divergence that turns out to be wrong rather than deliberate. [`authoring-skills`](docs/open-questions/authoring-skills.md) | decided |
| STACK-OFFER-1 | open-question | Who decides Layer 2 during an adoption | Decided: the router detects the technology, looks it up in `stacks.json` and asks - consent is gathered at intake and the stack is never applied on its own (R20 makes the layers independent) | the doubt is evidence before design: no run has recorded a registered stack being detected, offered cold, accepted and applied. The corpus's most-used entry line names the stack itself, the shipped stack-named line has never been run, and the two runs where a repo matched the registry without naming it ended with the agent or a declared profile answering instead of the user. Settled by one `FIELD-1` adoption on a matching repo where the user says yes. [`stack-offer-on-adoption`](docs/open-questions/stack-offer-on-adoption.md) | decided |
| LAYER-AXIS-1 | open-question | Whether a layer has to be a technology | Decided: yes - R20 defines Layer 2 as per-technology best practices, ADR-016 gives each a satellite repo, and a stack manifest identifies itself by `technology` | the doubt: the axis was fixed when Node/TS was the only second layer anyone wanted, and other practices - UX and product design, QA, security, data, operations - are just as reusable and just as opinionated. Three of them are already mislocated rather than hypothetical: no numbered rule prescribes a test discipline, so the only place this project states one is the node stack's test tiers; Layer 1 took the half of UX that renders as markdown (personas, journeys, research) while leaving the half with tooling and gates outside; and Layer 1 also ships one vendor's harness - `standard/.claude/`, its guards and every shipped skill - inside the layer that calls itself stack-agnostic. The harness is the case that breaks the shape rather than stretching it: its third part is a per-person context budget living outside every repository, so it can be neither a manifest entry nor drift. Answering "no" moves R20, the registry key, path precedence between layers (today an explicit non-decision that double counts a shared path), detection - practice layers can only be chosen, never inferred from a checkout - the delisting bar, and the single drift number. [`layers-beyond-technology`](docs/open-questions/layers-beyond-technology.md) | decided |
| SPEC-TREE-1 | open-question | Specs: one flat level or clusters as folders | Decided, provisionally: one flat level, the cluster as the leading word of the name (`specs/operations-housekeeping/`), because `spec-guard`, `spec-structure`, `self-verify` and `capability-map.json` read the first folder under `specs/` as the capability; the readable-name rule (`standard/specs/README.md`, Naming) works inside it. Raised by an adopter heading for hundreds of capabilities ([#158](https://github.com/repository-standards/core/issues/158)) | the doubt: clusters as folders of any depth (`specs/operations/housekeeping/room-inspections/`, a folder holding its own spec and child capabilities, the path reading as the spec's position in the product) browse better at scale. Discovery: evidence from one repo past ~50 capabilities on the flat form, then a decision between flat, one-level clusters and any-depth paths, with the script cost listed in [`spec-tree-shape`](docs/open-questions/spec-tree-shape.md) | decided (provisional, confirmed 2026-12-23, [list](docs/audits/2026-12-22-full-audit.md#provisional-decisions-2026-12-23)): one flat level; reopens on an adopter with measured pain past a hundred capabilities |

## Epic: Ideas

Features that might be worth building and are not decided. No records, no specs, no backlog
intent of their own until approved - see [`docs/ideas/`](docs/ideas/) for the full shape
(who it serves, provisional sketch, unknowns). An approved idea graduates into the normal
flow (a backlog intent of its own, a spec, records) and this row's status flips to
`graduated`.

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|
| CAPABILITY-STACKS-1 | idea | Capability stacks - a layer that crosses technologies | driving a browser is not a Node concern, but it lives in the Node stack because that is where it was needed first. A third kind of repository (`repository-standards/web-e2e`), adopted **alongside** a technology stack rather than instead of one | approval, then graduation into a backlog intent + spec + records. Open questions first: who owns a file two stacks both want, whether it survives its own generalisation from one example, whether one example is enough to generalise from at all. [`capability-stacks`](docs/ideas/capability-stacks.md) | parked |
| HERMES-PATTERNS-1 | idea | Two patterns worth adopting from Hermes Agent's real source | a source-level comparison against NousResearch/hermes-agent found most of what it does already built here, more rigorously - but its usage-triggered, dedup-latched skill suggestion and its agent-scoped, archive-only curator are not yet answered here | approval, then graduation - Pattern A likely folds into `STACK-LIFE-1`'s evidence gate rather than shipping standalone; Pattern B is a rule to record (ADR-051 clause or its own ADR), not a system to build. Open questions first: whether Pattern A duplicates or completes `STACK-LIFE-1`, where Pattern B's rule would live. [`hermes-inspired-patterns`](docs/ideas/hermes-inspired-patterns.md) | parked |
| DASHBOARD-SWITCHER-1 | idea | A switcher between a repository's dashboard and the stacks it pairs with | proposed by the owner: the docs site already switches between core and Node (ADR-031's "Repository Standards ▾"), core as "here" and Node one click away - the dashboard had no equivalent, so a viewer had no path between core's and a stack's dashboard short of already knowing its URL | built: `pages.yml` aggregates every registered stack's dashboard the same way it already aggregates docs, and `generate-dashboard` renders the switcher when run with `--registry`. Graduated: the switcher is specified in the `dashboard` capability spec ([`specs/dashboard/spec.md`](specs/dashboard/spec.md), JS-1), and `generate-dashboard` is claimed by that capability in the coupling map. [`dashboard-cross-repo-switcher`](docs/ideas/dashboard-cross-repo-switcher.md) | graduated |
| DISCOVERY-TRIAGE-1 | idea | A discovery entry always has a backlog row that triages it | `Outcome: none yet` is allowed forever and nothing makes anything come of it, so dossiers collect entries nobody owns and agents mistake them for intent (one adopting repository, 2026-12-11) | graduated into ADR-066: `discovery-digest` creates or joins a `DISC-<topic>` triage row (keep and catalogue / delete / ask), `discovery` is a backlog source, and the static guard `discovery-outcome-check` (run by `self-verify`) fails an entry routed nowhere. [`discovery-entry-needs-triage-row.md`](docs/ideas/discovery-entry-needs-triage-row.md) | graduated |

## Status & what's next

The restructure landed: one authored tree at `standard/`, the spec engine extracted as
the standard's own skills, the starter boot-verified, the discovery front door in
place; starter maintenance moved to repository-standards/node. One row is left to
do and it is the maintainer's: `REVIEW-PROVISIONAL-1`, the list of calls taken without him. The maintainer read the audit and accepted its
provisional decisions on 2026-12-23; what the audit leaves open is listed once in the report, not
as rows. Four rows closed after that carry `provisional` in their status and wait for the same read. The rows marked `blocked`
wait on something outside the repository (the owner's publish click, an evidence repo, an
adopter) and each says which.
