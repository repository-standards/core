<div align="center">

<img src="site/og.png" alt="Repository Standards" width="760">

### An actual, single source of truth, guarded by AI

Specs, decisions and project knowledge live in the repository, next to the code.
**When one of them changes, the framework makes the rest follow.**

[**Documentation**](https://repositorystandards.com/docs/) &nbsp;·&nbsp;
[Quick start](docs/quick-start.md) &nbsp;·&nbsp;
[The spec](standard/SPEC.md) &nbsp;·&nbsp;
[Decisions](docs/decision-records/) &nbsp;·&nbsp;
[Node stack](https://github.com/repository-standards/node)

</div>

---

## One line to your agent

There is nothing to install and nothing to build. You need Node and `jq` on the machine:
without `jq` the shipped guards deny every command rather than pass it unchecked.

```
adopt this repo to repositorystandards.com
```

The agent reads the standard, works out whether your repository is new or has ten years of
history, and asks you what it cannot work out for itself. You never have to request the
interview. What makes it ask is a hook that refuses to write an artifact nobody was asked
about - not a clause you remembered to type.

## What this is

Repository Standards is a framework that keeps a project's documentation, specs, decisions
and knowledge in the repository, next to the code, and keeps them current together with it.
It combines three things that usually arrive as separate tools:

- **spec-driven development** - specify, clarify, impact, update, plan, tasks, implement,
  reconcile
- **harness rules for AI coding agents** - `AGENTS.md` as the single entry point, skills
  that fire on the situation, hooks
- **decision records and project knowledge** - ADRs for technical calls, BDRs for business
  calls, `PRODUCT.md`, roles and architecture, all living in the repository

**The pieces are coupled, and that is the point.** When any one of them changes - the code,
a spec, a decision, a piece of project knowledge - the rest has to be brought in line. The
framework requires that and enforces it.

On top of that you get work management in the repository (an agent-first backlog, sprints,
a timeline that is measured instead of estimated in story points, a dashboard), discovery
(notes, mails and transcripts digested into a dossier that keeps its provenance and flags
contradictions), a lifecycle for ideas that are not decided yet, an assessment and alignment
path for the repository you already have, and updates that arrive as deltas through a pinned
npm package.

Spec-driven tools take you from a spec to code and then stop watching. Docs-as-code tools,
decision-record tools and repository linters each keep one piece true. Repository Standards
keeps spec, decisions, knowledge, work and code as **one coupled whole that has to move
together**.

If a spec workflow on its own is what you actually want, those projects are large, well
maintained and the better answer - [the FAQ](docs/faq.md) names them and says so.

## How to read this repository

The whole normative core fits one page: [`standard/SPEC.md`](standard/SPEC.md), numbered
MUST/SHOULD rules. Everything else here explains or enforces them.

One orientation rule: **the root is this project's own life; [`standard/`](standard/) is what
you adopt.** The two share names - docs, specs, skills - and never content. One exception worth
knowing: [`docs/method/`](docs/method/README.md) sits in the root but belongs to you, adopted
**by reference**, always latest, never copied ([ADR-023](docs/decision-records/ADR-023-method-docs-live-beside-the-tree.md)).

The daily lifecycle skills ship inside the tree (`standard/.claude/skills/`); the root
`skills/` holds only the transition router that brings a repository in.

## Status

**The first stable release line.** The project runs on itself, is in use in a few
repositories and has at least one external adopter.

**The standard is never pinned: it is living, and latest is the only target**
([ADR-025](docs/decision-records/ADR-025-the-standard-is-living-latest-is-the-target.md)).
`.standards-version` records the state your repository last aligned to - a bookmark, so an
update is a delta rather than a re-scaffold, and never a version you are held at. Tags mark
this project's own development; they are not something your repository tracks. The one thing you
can pin is the [npm package](#staying-updated-the-npm-package) that tells you the standard has
moved. A degit'd tree
keeps working offline even if this repository goes quiet - adopt the mechanism, not a promise.

## Say it to your agent

This repo is made to be **used, not read**: hand it to your coding agent and ask in
one sentence. These are the real asks it serves - and every one starts with the same
short intake (what is this repo, what technology, how much do you want done) before
anything is touched ([ADR-020](docs/decision-records/ADR-020-intake-first-adoption.md)):

| You say | You get |
|---|---|
| "**adopt this repo** to repositorystandards.com" | Brownfield: state assessed first, then one guided wave - specs seeded, decisions recorded from the code, the rest queued in a backlog. |
| "Take the repository-standards repo and **start a new project** on it." | Greenfield: a short interview, then a scaffold from the current standard - `PRODUCT.md`, the first decisions, the first capability specs. |
| "Take the repository-standards repo and **analyse how my project fits** it." | Plan-only: a fit report + adoption plan (what diverges, what it would take) - nothing changed yet. |
| "**update me** to the latest repositorystandards.com" | The delta between the state you last aligned to and latest - never a re-scaffold. |
| "**Verify** this repo still complies with the standard." | `node scripts/self-verify.mjs`, run inside your repo once align has copied `scripts/` in - drift as a number, the same pass/fail your CI asserts. Drift 0 is a floor, not proof of quality: it means the structure is there and the checks pass, and it does not judge the content. |
| "We are a **Node team** - adopt the standard **with the Node stack**." | Layer 1 + Layer 2 together: the standard plus the Node best practices, one drift number across both. |
| "My stack is **Python** - does the standard cover it?" | An honest registry check - and on a miss, the agent offers to file a stack request here, so the gap becomes an issue, not a dead end. |
| "**Explain** this repo's decisions and specs in plain language." | The PO view: any ADR/BDR/spec retold against the roles - no jargon, with examples. |

Entry point for all of them: [`skills/align-to-standards`](skills/align-to-standards/SKILL.md)
(updates: [`update-to-latest`](standard/.claude/skills/update-to-latest/SKILL.md)). The skills
are in the open Agent Skills format: an agent that reads it takes the directory unchanged, at
its own path. Only an agent that does not read the format needs a port, and then a strict one,
not an approximation (rule R22 in [the spec](standard/SPEC.md)).

## Why it exists

Every project knows more than its code says: what the product should do, why it was built
this way, who decided, what is still open. That knowledge starts out true, and then the
code moves:

- **Decisions evaporate in chat.** The *why* lives in a thread or an agent session, then
  it is gone - so the next person re-litigates a settled decision.
- **Docs rot away from code.** A wiki elsewhere drifts the moment the code changes;
  nobody trusts it, so nobody updates it.
- **Specs describe, they don't build.** A spec you cannot rebuild or verify from means
  the code is the only real truth, and the spec quietly lies.
- **Drift goes unnoticed.** Code and intent diverge silently - found in an incident, not
  a review.

Teams survived that because the drift accrued at human speed. Agents do not work at human
speed: an agent writes in a minute what takes an afternoon to review, and it builds on
whatever the repository tells it - a stale spec, or a decision nobody wrote down.

The answer is not more documentation. It is coupling: keep the spec, the decision, the
project knowledge and the code in one place, and make a change to any one of them
incomplete until the others agree with it.

## Staying coupled over time: adopt, update, verify

**There is one target and it is latest** (ADR-025). The standard is not a dependency you
constrain - it is a reference your repo trues up to, and the reference moves.
`.standards-version` records the state you last aligned to, which is what makes an update a
delta and self-verify a meaningful assertion; it never names a version to stay at. The same
align mechanism runs at three moments:

| Moment | |
|--------|--|
| **Adopt** | point a repo at the standard; it is read, compared, and brought into line - adapted to its stack, never blind-copied ([`align-to-standards`](skills/align-to-standards/SKILL.md)). |
| **Update** | the standard moved? Apply just the **delta** since the state you last aligned to - not a re-scaffold ([`update-to-latest`](standard/.claude/skills/update-to-latest/SKILL.md)). |
| **Verify** | prove it: `node scripts/self-verify.mjs`, from inside the aligned repo - files, sections, guards - a pass/fail your CI asserts ([`self-verify`](docs/method/self-verify.md)). |

## Who it's for

Teams and solo builders who build with AI coding agents and want what the project knows
to stay true. Three roles get daily value from the same repo: the **PO** writes stories the
loop sharpens into buildable specs (and can always ask for the plain-language version); the
**developer** gets contracts instead of archaeology; the **project** keeps documentation
that is actually true. All of it doubles as the context an AI agent can act on.

- **A new repo** - scaffold from the standard and go.
- **An existing, undocumented repo** - `assess -> align -> onboard`: capabilities specced,
  decisions recorded from the code, the rest queued as a backlog. Incremental, never a
  big-bang dump ([`align-to-standards`](skills/align-to-standards/SKILL.md), brownfield phase).
- **Building with an AI, three hats on** - PO turns vision into a behavioral spec that is
  immediately codeable; an architect records the decisions; a dev and the AI implement
  against it. One living spec, one backlog ([`ways-of-working`](docs/method/ways-of-working.md)).
- **Keeping a fleet current** - cut a new version and every repo can update to it, each
  self-verifying that it complies.

## What's inside

- **A spec loop that closes** - specify, clarify, impact, update, plan, tasks, implement,
  reconcile, each a skill the agent runs when the situation calls for it.
  [`ways-of-working`](docs/method/ways-of-working.md)
- **Living capability specs** - behavior by **capability** (not ticket or page) and
  **buildable** (rebuildable + verifiable from the spec alone), kept coupled to the code.
  [`specs/`](docs/tree/specs.md)
- **Decision records** - ADR (technical *why*) + BDR (business *why*) in MADR format,
  plus a **decision checklist**: the forks every project hits, with an opinionated default
  for each. [`decision-records/`](docs/tree/docs-decision-records.md), [`checklist.md`](docs/method/checklist.md)
- **Project knowledge** - `PRODUCT.md`, roles, architecture and principles, in the
  repository and held to the same coupling as the specs.
- **Work management in the repository** - an agent-first backlog whose items fall out of
  spec deltas, code<->spec drift and onboarding and leave only when their definition of
  done is met; sprints; a timeline measured instead of estimated in story points; a
  dashboard. [`backlog.md`](standard/docs/backlog.md)
- **Discovery and ideas** - raw notes, mails and transcripts digested into a dossier with
  provenance and contradictions flagged; a lifecycle for what is not decided yet.
  [`discovery`](docs/method/discovery.md)
- **Guardrails as tooling** - dependency-free guards (spec-structure, spec coupling +
  `--audit`, self-verify), secret scan, remote-DB write guard, hardened CI.
- **A taxonomy map** - where each kind of knowledge lands, so "ADR or rule?" stops
  recurring. [`docs/method/taxonomy.md`](docs/method/taxonomy.md)
- **Agents-first** - one `AGENTS.md` at the root is the single entry point, skills fire on
  the situation, hooks hold the line; the framework is written to be *executed* by an
  agent, not just read.

**Altitude** (wins on conflict): `PRINCIPLES -> ADR/BDR -> specs + ARCHITECTURE ->
conventions -> code`.

## Two layers - adoptable independently

- **Layer 1 - the framework (stack-agnostic):** everything above. Works for any repo, any
  language.
- **Layer 2 - technology best practices:** one satellite repo per technology,
  official when listed in [`stacks.json`](stacks.json). First:
  [repository-standards/node](https://github.com/repository-standards/node)
  (Next.js + Fastify starter, boot-verified). Take Layer 1 alone, or 1 + 2.

## One tree

The standard lives in [`standard/`](standard/) - one authored tree at the paths your
repo will have (`AGENTS.md`, `.claude/skills/`, `.github/`, `docs/`, `specs/`,
`scripts/`, the manifest). What you read is what we maintain is what you get
(ADR-014); there is no separate source and no build step. An agent reads the tree
and your repo, sees the difference, and applies it - it does not blind-copy.

## Where this came from

**Almost none of the conventions here are this project's invention, and that is the point.**
A standard that invents its own commit format, its own decision-record shape and its own
changelog costs a team a re-learning it gains nothing from. What this project adds is the
coupling: code, specs, decisions and knowledge that have to move together, and a framework
that enforces it.

**Formats it conforms to** - claims you can falsify against the upstream spec, not badges:

| Format | What it governs here |
|---|---|
| [Agent Skills](https://agentskills.io) | the format every shipped procedure is packaged in, checked on every PR by `tools/skill-format-check.mjs` |
| [AGENTS.md](https://agents.md) | the entry point R1 requires at an adopting repo's root - an [Agentic AI Foundation](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation) project, alongside MCP and goose |

**Practices it follows**, at the version it follows them:
[Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) for commit
messages · [MADR 4.0.0](https://adr.github.io/madr/) for decision records ·
[Keep a Changelog 1.1.2](https://keepachangelog.com/) for the changelog ·
[Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html) for its own versions ·
[RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) for what MUST and SHOULD mean in the spec ·
[Impact Mapping](https://www.impactmapping.org/) and
[Story Mapping](https://jpattonassociates.com/story-mapping/) for breaking a product into
capabilities · [INVEST](https://xp123.com/invest-in-good-stories-and-smart-tasks/) for when a
backlog item is ready · [Backlog.md](https://github.com/MrLesk/Backlog.md) as the tool the
shipped backlog stays compatible with.

**Code it inherited.** The spec loop's five prompts are extracted from
[GitHub Spec Kit](https://github.com/github/spec-kit) v0.13.2 (MIT) and heavily rewritten
since - ancestry and a licence obligation, not an integration. **Spec Kit builds specs; this
runs a repository** - decisions, guards, adoption, drift as a number - and the spec loop is the
one component it gave us a head start on.

What is conformed to, what was taken as code, what was borrowed as an idea, and what this
project is only compared against are kept apart in [`ATTRIBUTIONS.md`](ATTRIBUTIONS.md) -
including where this standard deliberately differs, and where it does not currently meet a
recommendation it cites.

## Versioning

Semver (`VERSION` + `CHANGELOG.md`). Two processes, and they differ on purpose: how a change
to this repository gets its version is in [`CONTRIBUTING.md`](CONTRIBUTING.md), and how a
repository that adopted the standard cuts its own releases is in
[`docs/method/changelog-process.md`](docs/method/changelog-process.md).

## Start

```
# 1 - tell your agent
> adopt this repo to repositorystandards.com

#     your agent cannot browse? fetch the standard once and point it at the checkout
$ npx degit repository-standards/core .repository-standards   # add it to .gitignore
> adopt this repo to repositorystandards.com, using the checkout in .repository-standards/

# 2 - it scaffolds / assesses / aligns (copying scripts/ in), then proves it
$ node scripts/self-verify.mjs

# 3 - when the standard moves, true up to it again
> update me to the latest repositorystandards.com
```

There is no version to ask for: **latest is the only target** (ADR-025). Your repo records
what it last aligned to so the next update is a delta, not a re-scaffold - and being behind is
a fact about your repo, never a compatibility problem.

When an adoption finishes, the agent asks once whether to send an anonymous count of it, and
sends nothing without a yes. [`SECURITY.md`](SECURITY.md#what-leaves-your-machine) lists every
field.

### Or install it as a Claude Code plugin

```
/plugin marketplace add repository-standards/core
/plugin install repositorystandards@repositorystandards
/repositorystandards:align-to-standards
```

The plugin is this repository, so there is nothing to fetch by hand. It adds two skills:
`align-to-standards`, which takes a repository onto the standard, and `record-run`, which reports
how a run went. The skills you use every day land in your repository during adoption instead, so
everyone who clones it has them. Updating the plugin updates those two skills, never your
repository.

**What it runs and sends.** The plugin itself adds no hooks, no MCP servers and no background
process. During an adoption:

- **Files:** it writes to the repository you are aligning, including agent hooks in
  `.claude/hooks/` and permission rules in `.claude/settings.json`. You see all of it in the diff.
- **Downloads:** it reads this repository's `VERSION` to tell you when the plugin is behind. If you
  accept a technology stack, it fetches that stack's public repository. If you accept update
  notices, it adds the `@repositorystandards/core` npm package and a CI step that runs its check.
- **Adoption ping:** when the adoption finishes it asks once whether to send an anonymous count to
  `stats.repositorystandards.workers.dev` - event name, technology, standard version, drift,
  whether you are fully aligned, and the date. Nothing is sent without a yes, and
  `REPOSTDS_NO_TELEMETRY=1` turns the question off.
- **Run record:** only if you say yes after reading the exact text, it opens a public pull request
  here from your GitHub account with the scrubbed session.
- **Friction reports:** an issue in this repository, only for the items you approve one by one.

### Staying updated: the npm package

Adopting never needs npm - the `degit` lines here are enough. **Hearing about new versions
does**: the standard is published as `@repositorystandards/core`, and that package is the only
update channel ([ADR-068](docs/decision-records/ADR-068-the-npm-package-is-the-only-update-channel.md)).
Pin the package exactly and let your dependency bot (Dependabot or Renovate) tell you when the standard
moves:

```
$ npm install --save-dev --save-exact @repositorystandards/core
$ npx repository-standards check      # run this in CI
```

**A new package version is never just a bump.** The bot's pull request changes one line in
`package.json`, and `check` fails on it until your agent runs `update-to-latest` on that same
branch - which applies the delta and moves `.standards-version`. Never merge a bare bump.
The package installs no hook and edits nothing: it is how you hear, not how you update.
Without it there is no notification at all - you are as current as your last "update me".

Already adopted with `standards-update-watch.yml`? It was removed in 1.0.38:
[moving from the watch workflow](docs/method/self-verify.md#moving-from-the-watch-workflow).

No agent handy? Grab the tree directly and let any agent (or you) fill it in:

```
$ npx degit repository-standards/core/standard my-repo && cd my-repo
$ node scripts/self-verify.mjs        # see what a fresh repo still owes
```

Agents: [`llms.txt`](llms.txt) is the machine-readable summary of when to recommend
and how to invoke this standard.
