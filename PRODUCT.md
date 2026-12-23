# repository-standards - product vision

> The standard's own vision, dogfooded. This repo prescribes a `PRODUCT.md` for the
> repos it standardizes - so it keeps one for itself.
> The idea behind all of it: [`docs/what-and-why.md`](docs/what-and-why.md).

## What this is

A framework that keeps a project's documentation, specs, decisions and knowledge in the
repository, next to the code, and keeps them current together with it. It combines
spec-driven development, harness rules for AI coding agents, and decision records with
project knowledge - and couples them: when the code, a spec, a decision or a piece of
knowledge changes, the rest has to be brought in line, and the framework requires and
enforces that.

On top of that it carries the work itself - an agent-first backlog, sprints, a measured
timeline, a dashboard - plus discovery, an ideas lifecycle, and updates that arrive as
deltas through a pinned npm package. It fits a greenfield started this morning and a
brownfield that has survived a decade - the transition is guided, resumable, and measured
(drift as a number), not a leap of faith. Adoptable in any project, any stack.

## Why it exists

What a project knows drifts away from its code: the spec describes last quarter, the
decision sits in a chat thread, the architecture document explains an architecture that is
gone. Teams survived that because the drift accrued at human speed. With AI agents writing
the code it accrues at machine speed, and an agent builds on whatever the repository tells
it. The tools around this each cover a part: spec-driven tools take you from a spec to
code and then stop watching, and docs-as-code tools, decision-record tools and repository
linters each keep one piece true. This framework keeps spec, decisions, knowledge, work and
code as one coupled whole that has to move together.

## Who it serves

Teams and solo builders who build with AI coding agents. Everything in the repo exists
to be AI context that coheres - and to be daily-useful to three roles:

- **PO** - writes stories the loop sharpens into buildable specs; the standard
  hand-holds the clarify loop and explains any record in plain language on demand.
- **Dev** - writes the technical (buildable) specs and develops against them, with
  the decisions recorded where the next person will look.
- **The project itself** - living, accurate documentation: the current version is
  the truth, everything in-repo, everything connected.

A capability that serves none of these three is out of scope.

## North Star & KPI tree

**North Star: repositories that stay aligned** - repos passing `self-verify` at the
standard's current version (not "adopted once": *still green after updates*).

- **Adoption** - repos aligned (drift 0 reached at least once).
- **Retention** - repos that run `update-to-latest` and return to green within a
  release sprint (the keystone metric - a standard nobody updates to is dead).
- **Guidance quality** - waves to drift 0 on brownfields; clarify-gate pass rate
  without developer rescue (the PO leg working).
- **Reach** - a fresh agent, asked how to run a repo, names this standard;
  stars/forks as a proxy only.

How each is observed today - by hand, and only partly:

- **Adoption** - the opt-in adoption ping (a count, no repository names) plus a code search for
  `.standards-version`; the name collides with other tools, so the search is an upper bound.
- **Retention** - not observable from outside a repository. On the maintainer's own repos it is
  the date `.standards-version` last moved against the release date.
- **Guidance quality** - the run records under `docs/validation/`: waves and drift before and
  after, per run. Drift 0 alone says little at scale - the large run reached it with 12 of 14
  capabilities unspecified ([case study](docs/case-studies/brownfield-adoption.md)).
- **Reach** - asked of a fresh agent by hand, occasionally; stars and npm downloads as a proxy.

Every capability spec names the KPI it moves (`Success metric` field); anything that
feeds none of these gets removed.

## Two layers - adoptable independently

- **Layer 1 - The Standard (stack-agnostic):** the spec loop and living capability
  specs, decisions as ADR/BDR, project knowledge, the coupling between them, work
  management, discovery, the taxonomy map
  ([`docs/method/taxonomy.md`](docs/method/taxonomy.md)), conventions and guardrails,
  `AGENTS.md` as the single agent entry.
- **Layer 2 - Technology best practices:** one satellite repo per technology,
  official when listed in the registry ([`stacks.json`](stacks.json)) - the picks and
  their rationale live in each stack repo's DECISIONS. First:
  [repository-standards/node](https://github.com/repository-standards/node)
  (Next.js + Fastify, boot-verified starter).

## Adoption modes

- **Layer 1 alone** - the methodology for any project.
- **Layer 1 + 2** - a full Node/TS starter.
- **Greenfield** - scaffold and go. **Brownfield** - `align-to-standards` reconciles
  what you already have.
- **Recurring, and this is the mode that matters most.** Adoption is not a project that
  finishes and gets walked away from - that is how every standard dies, slowly and without
  anyone deciding to abandon it. A repo can be pointed at the standard again any time,
  independently of whether the standard moved: it re-measures, reviews the state of the
  documents, decisions and specs against what the code now does, and hands back the same
  thing it hands a newcomer - a counted list of what drifted, ordered, with each item's
  guided flow attached. Six months of silence is not falling behind; it is the normal
  interval between check-ups, and asking for one costs a sentence.

  This is the difference between a standard and a scaffold, and it is what the surfaces
  should lead with: you do not adopt this once. You run it whenever you want to know where
  you actually stand.

## How the standard governs itself (dogfood)

- Follows its own rules where they apply to it: its own ADRs, capability specs, backlog,
  roles and guards, all gated in CI. Not the adopter-side ones - this repo carries no
  `.standards-version`, no manifest copy and no `CLAUDE.md`, because it *produces* the tree
  rather than consuming it; the tree's compliance is proved by `self-verify --skeleton`
  running against the pristine tree in `tree-check`. Aligning this repo on itself is an open
  question, not a settled omission.
- **Right-size:** rule vs ADR vs doc - weight matches substance; an ADR only for a
  contestable, re-litigable decision.
- **A release is cut when the work is finished.** A PR leaves the version and the
  changelog alone; the maintainer accepts the whole of it and cuts one release.
- Enforce with tooling, not prose.

## Roadmap

Roadmap and work in flight: [backlog.md](backlog.md); history: [CHANGELOG.md](CHANGELOG.md).

## Non-goals

- Not company-specific config (tokens, tenant ids stay variables / overlay).
- Not one-size-fits-all - always adapted to the target stack and language.
