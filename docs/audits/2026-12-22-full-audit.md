# Full audit - 2026-12-22

> **Status: awaiting human review.** Every P1 and P2 of both passes has been re-checked against
> the code and is marked fixed, filed or rejected under
> ["Finding-by-finding check"](#finding-by-finding-check-2026-12-23), and the decisions taken
> without the maintainer are listed under
> ["Provisional decisions"](#provisional-decisions-2026-12-23). What is left is the read: the
> `AUDIT-1` row in [`backlog.md`](../../backlog.md) closes when the maintainer has accepted or
> overturned that list.
> A second pass was added the same day; it corrects four of the first pass's priorities and
> adds findings of its own, so read ["Second pass"](#second-pass) before acting on the P1 list.

## Scope and method

Audited at `core` 1.1.0 (`e24623f3`) and `node` 0.4.0 (`3262e65`), the day after the 1.1.0
release. Covered: both repositories' own workflows, the workflow templates shipped to adopters,
both CLIs, the shipped guard scripts, this repo's gates and their tests, the adoption-stats
worker, the landing page and docs generator, the Node starter, the public documents, and the
GitHub and npm settings of both repositories.

Four independent read-only review passes ran in parallel (security and supply chain, engine and
gates, Node stack and starter, site and docs). The findings marked **verified** were then
re-read in the code or re-queried on GitHub/npm by the reviewer who compiled this report; the
ones marked **reproduced** were executed in a scratch repository. Everything else is a single
reviewer's reading and is marked **read only**.

Not covered: the starter was not booted locally (CI was green on 2026-12-21), `SPEC.md` and
`ADAPTING.md` in `node` were not read line by line, `tools/docsite.mjs` was read only around
its inline renderer, and no finding was tested against a real adopter repository.

## Verdict

| Area | Verdict |
|---|---|
| Security | No critical hole. Supply-chain basics are strong (SHA-pinned actions, OIDC publishing with provenance, no stored tokens, no lifecycle scripts). The gaps are in settings and in what a publish waits for, not in code. |
| Function | The central guard can be satisfied without doing what it asks for. Three ways to get a false `OK` were reproduced. This is the most important finding in the report, because the guard is the product. |
| Quality | Zero-dependency claim holds, gates are green (32 steps), tests exist for most guards but miss exactly the bypasses below. |
| Performance | Fine for adopters. This repo's own gate run takes about 6 minutes, almost all of it process spawning. |
| Docs and product | Public documents contradict each other on telemetry, versioning, pinning and adopters, and the 1.1.0 release has no description anywhere. |
| Adoption cost | Heavy for a solo developer on day one. The `core` profile removes only 9 entries. |

Priorities: **P0** act now, **P1** before promoting the product further, **P2** next release,
**P3** when convenient. No P0 was found.

## Fix status (2026-12-22)

The owner ordered the fixes before the human review this report asks for, so the review now
reads the fixes as well as the findings. Fixes were written by agents and each landed through
the full gate set; the finding-by-finding check that followed is the next section.

| Landed | Covers |
|---|---|
| core pull request 186 | guards that gave a false `OK`: spec coupling, backlog archive, adoption gates, decision records, discovery outcome, schema pair, facts |
| core pull request 189 | agent hooks: pushes judged by the words the shell runs, CI secret writes behind flags and plain HTTP, an unresolved database target treated as remote. A database variable that resolves to this machine is local work and is allowed |
| core pull request 190 | `self-verify` no longer trusts the manifest about its own guards; npm publish runs only from main and only after the gates; an edited guard is not offered a content exception |
| core pull request 191 | elicitation: an answer is required, not only a question; shell writes to gated paths are refused |
| core pull request 193 | skills: `spec-specify` no longer overwrites a spec, the pre-PR review is as strict as CI, nothing is published or sent without a yes to the exact text (ADR-075), one adoption prompt everywhere |
| core pull request 194 | `release-tag` runs only from main, a registry error fails the publish instead of reading as "not published", `MultiEdit` is gated like `Edit`, the remaining consent wording |
| node pull request 36 | the starter findings: secret scan, spec guard, boot |
| the push, CI secret and elicitation guards | a push or CI secret command that takes its arguments from stdin is refused; the elicitation guard finds its declaration from the work tree's root, so a subdirectory is not a way out |
| the versioning rule | a pull request no longer moves the version or writes the changelog; the maintainer cuts one release when the work is finished and accepted |
| settings | secret scanning, push protection and Dependabot security updates enabled on both repositories |

What is still open is listed once, under "Provisional decisions" below.

## Finding-by-finding check (2026-12-23)

Every P1 and P2 below was re-read against the code on `main` by an agent that was told not to
trust the table above. "Fixed here" means fixed in the pull request that added this section.
"Filed" means it is carried by the provisional list further down, which the maintainer reads.

### First pass

| Finding | State |
|---|---|
| Moving code out of a capability is invisible to the coupling guard | fixed, re-run in a scratch repository |
| Any file under `specs/<capability>/` satisfies the coupling | fixed, re-run |
| The archive check passes when the base ref does not resolve | fixed, re-run |
| A publish does not wait for the gates, from any branch | core fixed; node now publishes only from main (node pull request 37). Node has no gates job in that workflow and neither repository has a protected environment - filed |
| The documented command resolves to an unclaimed npm name | rejected: `npx repository-standards check` runs the binary of the scoped package once it is installed, which is the only way the docs tell anyone to run it. Registering the unscoped name as a squat guard is filed |
| The organisation does not require two-factor authentication | filed: no member lacks it today, the switch itself is the owner's |
| Secret scanning, push protection, Dependabot updates disabled | fixed, read back from the API |
| "No telemetry" beside a skill that sends a ping | fixed here: the quick start and both `llms.txt` copies now say what is asked and how to turn it off |
| 1.1.0 shipped with no description | filed: 1.1.1 has a real entry; the empty headings from 1.0.25 to 1.1.0 and the title-only release bodies stay as they are |
| Three descriptions of versioning disagree | fixed here: the last stale clause in `CONTRIBUTING.md` is gone |
| The landing page has no doctype or `lang` | fixed here |
| `vitest.config.ts` called optional | fixed |
| `turbo.json` passes build variables without hashing them | fixed |
| The starter boots with a public fallback auth secret | fixed |
| The starter's rate limit is one bucket for everyone | fixed |
| The adoption counter is unauthenticated and unbounded | filed |
| A registered stack's `site/` is copied without review | filed |
| Merge settings contradict the linear-history rule | fixed here: both repositories now allow rebase merges only. Required linear history on node and enforcement for administrators are filed |
| `--base` with an empty or missing value is a silent pass | fixed here for the coupling guard (exit 2); `spec-structure` falls back to a full scan, which is stricter, not weaker |
| The coupling guard prints a stack trace on a bad base | fixed here: one line, exit 1 |
| `repository-standards check` reports 0.0.0 from a checkout | fixed here |
| `node` is still aligned to 1.0.45 | filed |
| `starter-boot.yml` carries its cron in the required check's file | filed |
| "Boot-verified" covers the dev server only | fixed |
| `check:all` skips `e2e/`, `perf/` and root configs | fixed |
| Type stripping without `erasableSyntaxOnly` | fixed |
| `pnpm test:all` "with no setup" | fixed |
| Four different entry lines | fixed |
| Pin or no pin | fixed |
| Adopters: README and FAQ disagree | fixed here |
| Who publishes the domain | fixed here |
| Private details in a public repository | partly fixed here: machine paths are out of the run records and the launch file. A private project's name is still the example value in the elicitation points file, its tests and one fixture - filed |
| Serving and SEO: no canonical, icon, robots, sitemap, 404; three non-public files served | filed |
| Contrast of the dim text | fixed here: 5.5:1 or better on both backgrounds |

### Second pass

73 rows were checked: 48 fixed, 11 observations with nothing to fix, 14 partly fixed or open.
The 14:

| Finding | State |
|---|---|
| The unscoped npm name is unclaimed | filed, as above |
| `vitest.config.ts` required in a repository with no vitest | filed (node) |
| `self-verify` trusts a manifest the repository can edit | partly fixed: a deleted guard is caught; a deleted file or section entry only with the npm package installed - filed |
| The database hook passes five migration tools | fixed here: goose, sqlx, diesel, node-pg-migrate and golang-migrate are judged like the others |
| A closed sprint may hold `todo` rows | filed |
| Public wording outruns enforcement | filed: "drift 0 is a floor" is in `llms.txt` and not yet in the README or the landing |
| Sprint, archive and discovery checks have no rule behind them | filed |
| "100% adopted" and the first feature blocked | partly fixed: seeded specs now carry their clarifications; the final report does not yet list what waits for review - filed |
| `scale` is the default profile | filed |
| No skill writes the archive that `sprint-close` is said to write | filed |
| `spec-clarify` requires the question tool, with no fallback | filed |
| The docs site applies emphasis inside URLs | filed |
| The dashboard shows a record with no status as "Accepted" | filed |
| The docs site deletes its output directory without validating it | filed |

### The six assumption points

Answers written without the maintainer; each is provisional.

1. **The central claim has never been measured.** Accepted as true. The public wording stays
   at what the code supports: the guard makes a spec change accompany a code change, it does not
   judge the text. The thirty-pull-request measurement needs a real adopter's history and is the
   first thing to do with one.
2. **This repository is evidence against the claim.** Accepted, and answered by removing the
   cause: a pull request no longer writes the changelog, so no heading can be created empty.
   The old empty headings are left as the record of what happened.
3. **Routine work goes around the guard.** Accepted as a calibration fault. The 1.1.1 cut went
   through the gates without an override; if the next cut needs one, the guard gets an
   exemption for a release commit instead of the maintainer's override.
4. **Building has outrun validation.** Accepted. Nothing new is planned; the pool holds only
   rows that wait on the outside world.
5. **The competitor is one instruction file and a docs folder.** Accepted as the open product
   question. No `minimal` profile is built on a guess: it waits for the first person who stops
   adopting because of the weight.
6. **"Guarded by AI" promises more than is there.** Partly accepted. The hooks no longer fall to
   a quoted subcommand or to arguments piped from stdin, but a script that writes internally is
   still unseen. "Catches accidents" is the honest claim and the tagline is the owner's call.

## Provisional decisions (2026-12-23)

Taken without the maintainer, who asked for the backlog to be cleared and for every such
decision to be listed in one place. Nothing here is released: the next version is cut after
this list is accepted or overturned.

**Decided and done**

- Both repositories allow rebase merges only (squash and merge commits switched off).
- Three upstream prompt changes were taken from `github/spec-kit` (range `v0.15.1..v1.5.1`)
  into `spec-clarify`, `spec-implement` and `spec-tasks`. The standing scan row is closed and
  replaced by a step of the release in `CONTRIBUTING.md`.
- The field-evidence row is closed on the records that exist: the unregistered-stack run was
  already recorded. The exhibit row is closed on a written case study, not on a public
  repository adopted by its own maintainer, which still does not exist.
- The case study describes repositories by kind, as the anonymization rule asks, but cites run
  records that name the public upstreams. Either the citations go or the rule gains an
  exception for public upstreams.
- The database guard refuses a client fed from stdin that names no host.

**Decided, nothing built**

- A stack ships data only until a second stack exists (the stack-procedures question).
- Specs stay one flat level (the spec-tree question).
- The two open ideas (capability stacks, patterns from another agent) are parked.
- The profile split stands until a team of two to five adopts.
- No second stack, and no operate depth beyond the postmortem template, until someone outside
  asks.

**Left for the owner, because only the owner can**

- Publishing: the three posts, the channel submissions, the videos. Each is public and under
  the owner's name.
- Organisation-wide two-factor enforcement, and registering the unscoped npm name.

**Filed here instead of as rows**

- node: a gates job before publish, the cron out of the required check's file, required linear
  history, and the update from 1.0.45 to the current version.
- A protected environment for publishing in both repositories; enforcement of branch rules for
  administrators on core.
- The adoption counter: a rate limit and a daily cap.
- A registered stack's site pinned to a reviewed commit.
- The site: canonical link, icon, `robots.txt`, sitemap, a 404 page, and the three files that
  should not be served.
- Release bodies taken from the changelog section; the stale `RELEASE-NOTES.md`.
- The private project's name used as the example value in the elicitation points file.
- Still open in the guards: a forged `human` ledger row passes, `self-verify.mjs` can be edited
  in the pull request it judges, a manifest entry deleted by an adopter is undetectable without
  the npm package, and no hook sees a script that writes internally.
- From the second pass: a closed sprint holding `todo` rows passes; no skill writes the archive
  `sprint-close` is said to write; `spec-clarify` has no fallback without the question tool;
  `scale` is the default profile; the sprint, archive and discovery checks have no rule behind
  them; "drift 0 is a floor" is missing from the README and the landing; the adoption report
  does not list the seeded specs that wait for review; the docs site puts emphasis inside URLs
  and deletes its output directory unchecked; the dashboard shows a record with no status as
  accepted; node requires `vitest.config.ts` where there is no vitest.

## P1 - fix before promoting further

### Guards that pass when they should not

1. **Moving code out of a capability is invisible to spec-guard.** (reproduced)
   `standard/scripts/spec-guard.mjs:331-335`. The diff runs with rename detection, so a moved
   file is listed under its new path only. `git mv src/payment/charge.ts src/other/charge.ts`
   plus a blank line in the other capability's spec reports `OK` and the payment spec is never
   touched. Fix: `--no-renames` on all three diff calls.
2. **Any file under `specs/<cap>/` satisfies the coupling.** (reproduced, verified at
   `spec-guard.mjs:407`) A changed source file plus one appended newline in `spec.md`, or a new
   empty file in the spec folder, reports `OK`. Fix: require a non-whitespace change to the
   capability's spec markdown.
3. **backlog-archive-check passes when the base ref cannot be resolved.** (reproduced, verified
   at `standard/scripts/backlog-archive-check.mjs:327-342`) An unknown or unfetched base makes
   `git show` return nothing, which is read as "the backlog is new in this change" and exits 0.
   A shallow CI clone passes silently. Fix: verify the base first and exit non-zero when it
   does not resolve.

Each of the three is one missing fixture in `tools/spec-guard-test.mjs` or
`tools/backlog-archive-check-test.mjs`.

### Publishing

4. **A publish does not wait for the gates, and can be dispatched from any branch.** (verified)
   `.github/workflows/npm-publish.yml` and `release-tag.yml` in this repo, and
   `npm-publish.yml` in `node`, run on push to `main` in parallel with `checks`, and all three
   accept `workflow_dispatch` with no ref condition and no protected environment. Trusted
   publishing binds the workflow file, not the branch, so anyone with write access can dispatch
   from a branch carrying a bumped `VERSION` and npm accepts it with valid provenance. Branch
   protection does not apply to admins in this repo, so a merge that bypasses the required
   check also publishes at once. Fix: `if: github.ref == 'refs/heads/main'`, a protected
   environment that the npm trusted-publisher entry also names, and run the gates inside the
   publish job (or trigger it from a successful `checks` run).
5. **The documented command resolves to an unclaimed npm name.** (verified: `npm view
   repository-standards` returns 404) `README.md:289`, `docs/quick-start.md:28` and
   `llms.txt:29` tell readers to run `npx repository-standards check`. Without the scoped
   package installed that fetches the unscoped name, which anyone can register. Fix: register
   the unscoped name, or write `npx @repositorystandards/core check`.

### Account and repository settings (verified on GitHub)

6. **The organisation does not require two-factor authentication**, and it owns two packages
   that publish from CI.
7. **Secret scanning, push protection and Dependabot security updates are disabled** on both
   public repositories. All three are free for public repositories.

### Public claims that are not true

8. **`SECURITY.md:3-4` says "no telemetry"; the entry skill sends a ping.** (verified)
   `skills/align-to-standards/steps.md:210-214` posts to a Cloudflare Worker unless
   `REPOSTDS_NO_TELEMETRY` is set, and the landing page fetches from the same service. README,
   quick start and `llms.txt` do not mention it. Fix: correct `SECURITY.md` and state the ping
   and its switch once in the README and the quick start.
9. **1.1.0 shipped with no description.** (verified) `CHANGELOG.md` carries 22 empty headings
   from 1.0.25 to 1.1.0, `RELEASE-NOTES.md` stops at 1.0.21, and the GitHub Release body is
   the title. An adopter running an update has nothing readable to compare against. The README
   still promises an `## Unreleased` entry and maintainer-written release notes. Fix: one short
   note per release in one place, and remove the promises that no longer hold.
10. **Three descriptions of versioning disagree.** (read only) `README.md:256-258` says a pull
    request never bumps; `PRODUCT.md:105-107` and `AGENTS.md:73-75` say every pull request cuts
    a PATCH release. Fix: one rule, the others link to it.
11. **The landing page has no doctype, `<html lang>` or `<head>`.** (verified: the file starts
    at `<title>`) Quirks mode, and no language for screen readers. Fix: add them and assert it
    in `tools/site-check.mjs`.

### Node stack

12. **`SHIPPED.md:23` and `ADAPTING.md:74` call `vitest.config.ts` optional;
    `stack.manifest.json:51` requires it.** (read only) `SHIPPED.md` ships in the npm package,
    so an adopter reads one thing and self-verify counts another.
13. **`starter/turbo.json` passes build-affecting variables through without hashing them.**
    (verified that only `globalPassThroughEnv` is declared) `API_ORIGIN` is baked into the Next
    build, so a cache hit can return a build with the previous origin. Fix: declare it in the
    build task's `env`.

## P2 - next release

### Security

- **The starter boots with a public fallback auth secret.** (verified,
  `node/starter/packages/auth/src/index.ts:49`) A deploy that forgets `BETTER_AUTH_SECRET`
  signs sessions with a string that is in a public repository. `trustedOrigins` is hardcoded
  to localhost. Fix: throw when `NODE_ENV` is `production` and the secret is unset.
- **The starter's rate limit is one bucket for every user.** (read only,
  `node/starter/apps/api/src/server.ts:19,46`) No `trustProxy`, and all traffic arrives through
  the Next rewrite, so every request has the proxy's address.
- **The adoption counter is unauthenticated and unbounded.** (verified,
  `services/adoption-stats/worker.js:44-66`) A loop inflates the public number on the landing
  page and can exhaust the database quota. Fix: a rate-limit rule and a per-day cap.
- **A registered stack repository's `site/` is copied onto the main origin without review**
  (read only, `.github/workflows/pages.yml:76-84`): write access to `node` is script on
  `repositorystandards.com`.
- **Merge settings contradict the linear-history rule.** (verified) Squash and merge commits
  are allowed on both repositories; `node` does not require linear history; this repo's
  protection does not apply to admins and does not require an up-to-date branch.

### Function

- **`--base` with an empty or missing value is a silent pass.** (reproduced,
  `spec-guard.mjs:60-61`, same pattern in `backlog-archive-check.mjs` and
  `spec-structure.mjs:53-54`) An empty CI variable lands here. Fix: exit 2.
- **spec-guard prints a stack trace on a bad base, an empty repository or a non-git
  directory.** (reproduced, `spec-guard.mjs:69`) It fails closed, but a fresh `git init`
  adopter sees a crash. `spec-structure.mjs:76-95` already handles this properly.
- **`repository-standards check` reports version 0.0.0 from a checkout or a git install.**
  (reproduced, verified at `bin/repository-standards.mjs:11`) It reads the placeholder in
  `package.json`. Fix: fall back to `VERSION` and ship it in `files`.
- **`node` is still aligned to 1.0.45** while 1.1.0 is on npm (verified). The delta is small.
- **`starter-boot.yml` carries its cron in the same file as the required check.** (verified)
  GitHub disables a scheduled workflow after 60 days without activity, which also disables its
  pull-request trigger and blocks every pull request on the required `boot` check. This has
  already happened once. Fix: move the schedule to a separate workflow that calls this one.
- **"Boot-verified" covers the dev server only.** (read only) CI builds the starter and then
  Playwright starts `pnpm dev`; the production build is compiled but never run.
- **`check:all` in the starter never lints or typechecks `e2e/`, `perf/`, or the root
  configs.** (read only)
- **The API runs on native type stripping without `erasableSyntaxOnly`** (read only): an enum
  passes `tsc` and fails at runtime.
- **README says `pnpm test:all` works with no setup**; it needs Docker and an installed
  Chromium (read only, `node/README.md:88`).

### Docs and product

- **Four different entry lines** across `README.md:25`, `README.md:99-101`, `README.md:266`
  and `llms.txt:20`; the `entry-line` fact does not cover `llms.txt`.
- **Pin or no pin.** `README.md:83` says there is no version to pin to; `README.md:284` says
  pin it exactly. `README.md:22` says nothing to install; `README.md:288` runs `npm install`.
  Runtime requirements (Node, `jq`) first appear at `docs/quick-start.md:63`.
- **Adopters.** `README.md:80-81` and `llms.txt:39` claim at least one external adopter;
  `docs/faq.md:93-94` says there is none.
- **Who publishes the domain.** `site/README.md` and `.github/workflows/pages.yml:1-16`
  disagree.
- **Private details in a public repository.** (verified) `.claude/launch.json` is tracked and
  contains absolute paths on the maintainer's machine; five files under
  `docs/validation/human-prompting/` contain machine paths; the shipped
  `standard/.claude/elicitation/points.json` names a private project in eleven evidence
  strings (lines 59-306), and so do `backlog.md:235` and
  `node/starter/.github/workflows/ci.yml:5`. The shipped file is copied into every adopter.
- **Serving and SEO.** No canonical link, favicon, structured data, sitemap, robots file or
  404 page. The deploy uploads all of `site/`, so `previous.html`, `README.md` and
  `site.config.json` are public.
- **Contrast.** `--dim` on the page background is roughly 3.8:1 at 9.5 to 11.5 px, below AA.

## P3 - when convenient

- Shipped guards build shell strings from git-derived paths and refs (`spec-structure.mjs:268,
  490`, `spec-guard.mjs:332`, `backlog-archive-check.mjs:337`). `JSON.stringify` is not shell
  quoting. Low impact in CI; real when a maintainer runs the guards on a contributor branch.
  Fix: `execFileSync` with an argument array, as `spec-guard.mjs:365` already does.
- `checks.yml:25` interpolates `github.base_ref` into the script, which the shipped template
  forbids, and has no `permissions` block.
- The gitleaks checksum is downloaded from the same release as the binary
  (`standard/.github/workflows/gitleaks.yml:34-42`); pin the expected hash in the workflow.
- The agent guards are bypassed by quoting the subcommand or by a git alias (reproduced against
  `no-force-push.sh`). Document them as accident guards and rely on branch protection.
- `tools/docsite.mjs:295-298` does not filter link schemes and `:293` does not escape `alt`.
  The dashboard writes `meta.name`, `version` and `commit` to `innerHTML` unescaped and keeps
  its password in `sessionStorage`.
- Starter: Postgres and Redis in `docker-compose.test.yml` bind to all interfaces; Redis is
  unused; CSP is report-only with no report endpoint; HSTS `preload` is on by default;
  `server.ts:96` exits silently when the path contains a space; `/api/ready` always answers
  ready.
- CLI: `--version` and `-h` exit 2; the comparison is inequality, so a repo pinned ahead of a
  stale package is told to update; nothing tests `bin/`.
- `npm-publish.yml` treats a network error from `npm view` as "not on npm yet" and exits green.
- `node` has no tags or GitHub Releases.
- Gate run: `verifyAgentGuards.sh` runs three times and accounts for most of the 6 minutes;
  the runner has no per-step timeout; the site step rewrites tracked files during a check run.
- `self-verify.mjs` and `elicitation-provenance.mjs` do not set `core.quotePath=false`; hashes
  decode binary files as UTF-8 (read only).
- `SECURITY.md` gives two contact routes with a duplicated paragraph, one a personal mailbox.
- Decision records: 73 records, index complete, two status formats, index rows far longer than
  the index's own brevity rule.
- `node/AGENTS.md` still tells contributors to write under `## Unreleased`.

## Adoption cost

`standard/` is 111 files. `SPEC.md` is 331 lines with 28 rules and 63 MUSTs. The manifest
lists 59 files (27 required in the `core` profile), 11 guards, 8 required decisions and 21
skills; the entry skill alone is 991 lines. For a solo developer that is 21 skills and 8
decisions before any value appears.

This repository's own records point the same way: `backlog.md` is 59 KB across 85 rows,
`CHANGELOG.md` is 485 KB, and 20 versions shipped in two days. Recommendation, as a decision
for the maintainer and not a defect: a `minimal` profile (agent instructions, specs, decision
records, self-verify, the six spec-loop skills) with sprints, timeline, dashboard, discovery
and ideas as opt-in.

## What this audit did not question

Everything above asks whether the product is built correctly. None of it asks whether the
product does what it says. These six points are the reviewer's opinion, offered for the
maintainer to argue with; they are not defects and they have no priority.

1. **The central claim has never been measured.** The promise is that the guard keeps specs
   true. What the guard checks is that a spec file changed. Closing the three bypasses in P1
   does not change that: an agent facing a blocking gate writes the smallest text that passes,
   and no script can tell whether that text is true. The measurement that would settle it:
   take thirty merged pull requests from a real adoption and have a person judge whether each
   spec change describes its code change. That ratio is the product's actual result, and
   nothing in either repository records it.
2. **This repository is evidence against the claim.** Twenty-two changelog headings with
   nothing under them are a document that passes its gate and says nothing, which is the
   failure the standard exists to prevent. If the process produces that for its author, it
   will produce it for an adopter.
3. **Routine work goes around the guard.** A release cut trips the coupling guard and has
   been merged with an admin override (from the maintainer's working notes; not re-checked
   against the merge history in this audit). A guard its own author overrides on a schedule is
   miscalibrated, and an adopter will learn the same reflex.
4. **Building has outrun validation.** 73 decision records, 28 rules, 21 skills and 20
   versions in two days, while the FAQ says there is no public adopter and the README claims
   one. Suggested: stop adding, and watch three people who have never seen the product adopt
   it, noting where each one stops.
5. **The competitor is not another framework.** It is one instruction file and a docs folder,
   which cost nothing. Nothing here says what the five-file version of the standard gives over
   that. The `minimal` profile under "Adoption cost" is therefore closer to a precondition
   than an option.
6. **"Guarded by AI" promises more than is there.** The agent hooks are defeated by quoting a
   subcommand. "Catches accidents" is the claim the code supports.

The first pass also left four things undone: a real adoption on an unrelated repository,
a deliberate attempt to cheat every guard, a local boot of the starter, and a second reviewer
on the findings marked read only. The second pass below did all four, and read the skills
and mapped the rules to their enforcement as well.

## Second pass

Six independent runs on the same commits, each in scratch copies; neither repository was
modified. Evidence labels: **run** means executed and observed, **source** means read at the
cited line, **re-checked** means the first reviewer confirmed it separately afterwards.
Findings here are additional to the lists above and carry their own priority.

### Corrections to the first pass

A second reviewer re-read 36 findings against the source: 26 confirmed, 7 overstated, 2 with
a wrong line number, 1 wrong.

- **Wrong:** "19 versions in two days" was 20 (1.0.27 to 1.1.0; corrected in place).
- **P1 item 3 is narrower than stated.** The shipped workflow checks out with `fetch-depth: 0`,
  so the unresolvable-base case needs a mistyped or deleted base, not a shallow clone. P2.
- **P1 item 5 is not P1.** The docs install the scoped package first, after which `npx
  repository-standards` resolves to the local bin. The unscoped name is still unclaimed and
  worth registering. P3.
- **P1 item 9 and point 2 above:** leaving the changelog headings empty is a maintainer
  decision, not an oversight. What remains is that no file in the repository records that
  decision, and the shipped rule (`standard/SPEC.md:272`) still requires an entry per change
  and a version move per pull request, which is no longer the practice (per the maintainer's
  working notes, releases are now cut in batches). P2.
- **P1 item 12 is P3.** Only a repository with no vitest at all is affected.
- Two contradictions listed under "Docs and product" (pin vs no pin, nothing to install vs
  `npm install`) are reconciled further down the README.
- All nine read-only findings about the starter were confirmed by experiment (see below).

### P1 - the guards measure themselves

Every guard in the manifest and every hook was attacked on purpose in a scratch adopter
repository: 16 units, 15 gave a passing verdict without the work being done, 1 held
(`guards.sh` and `lib.sh`). No guard crashed into a pass. All **run**.

1. **self-verify trusts a manifest the checked repository can edit.** Deleting entries gives
   "OK - drift 0 - 100%" on six entries; setting a guard entry's `run` to `true` goes green
   with nothing printed; a `content` exception over `scripts/**` with the reason "." lets
   every guard be gutted and still reports "compliant" at 93%
   (`standard/scripts/self-verify.mjs:391-401`, `:826-843`). The fix is to compare against
   the published manifest for the recorded version, not the local copy.
2. **The shipped workflow can be switched to advisory and still score 100%.** The manifest
   checks that the keys are present, not that `--block` is
   (`standard/standard.manifest.json:388`).
3. **spec-guard accepts its own exclusions from the pull request it is checking.** A `!file`
   line or an `$unclaimed` entry added in the same change passes both modes
   (`standard/scripts/spec-guard.mjs:86`, `:106`, `:118`).
4. **The elicitation guard opens on a question nobody answered.** One rejected or unanswered
   question unlocks `PRODUCT.md` and `roles.md`, and any write through the shell passes while
   the same write through the editor is denied
   (`standard/.claude/hooks/elicitation-guard.mjs:104-105`, `:170`, `:293`, `:333`).
   Confirmed independently by the second reviewer.
5. **A ledger row reading `human | x | x` satisfies elicitation-provenance**
   (`standard/scripts/elicitation-provenance.mjs:438`), and an invented owner quote passes
   when it uses curly or Polish quotation marks (`tools/elicitation-check.mjs:39`, `:69`).
6. **The remote-database hook passes `psql $DATABASE_URL -c "DELETE ..."`**, a `service=`
   connection, `mongosh`, `redis-cli`, `node -e`, and five migration tools
   (`standard/.claude/hooks/no-remote-db-writes.sh:29`, `:43`, `:104`).
7. **The force-push hook passes `--mirror`, `--prune`, a quoted `"+main"` and `":main"`**
   (`standard/.claude/hooks/no-force-push.sh:20`, `:28`, `:33`), in addition to the quoting
   bypass already listed.
8. **This repository does not pass the gate it ships.** `tools/gates.yml:25` runs
   `spec-structure` without `--block`; with `--block` it exits 1 on a clean checkout, because
   `specs/elicitation` and `specs/verify-engine` are marked `live` and fail the clarify gate.
   (**re-checked**.) The failure is itself a false positive: the guard counts mentions of the
   `[NEEDS REVIEW]` marker inside the spec that documents the marker. Not a recorded
   exemption.

P2, same run: `gh -R owner/repo secret set` passes the secret hook
(`no-ci-secret-writes.sh:25`); an untouched template with its `{{...}}` slots passes
adoption-gates (`adoption-gates.mjs:146-175`); `Status: Live` in another letter case, a tier
of `tbd`, or a deleted "Job stories" section passes spec-structure (`:245`, `:266`, `:591`);
a record named `adr-001-x.md` is invisible to decision-records-check and a `Superseded`
status skips its content checks (`:78`, `:184`, `:312`); `README.md` or `/etc/hosts` is an
accepted discovery outcome (`discovery-outcome-check.mjs:42`, `:130`, `:199`); an optional
guard whose script is missing reports NOT RUN and exits 0. P3: `claims: []` empties
facts-check, a schema file can be paired with itself, a closed sprint may hold `todo` rows.

False positives, which is what teaches people to override: the hooks block `git commit -m`
and `grep` when the message or pattern merely contains `git push --force`, and
`gh pr create --title` when the title mentions `gh secret set`.

### P1 - what the rules actually have behind them

All 68 normative statements in `standard/SPEC.md` (61 MUST, 7 SHOULD) were traced to the code
that enforces them (**source**).

| What stands behind the rule | MUST | SHOULD |
|---|---|---|
| Checked and blocking in the shipped workflow | 16 | 1 |
| Checked, but advisory or local only | 6 | 2 |
| Existence or shape checked; the rule is about content | 8 | 0 |
| Prose only | 29 | 4 |
| An agent skill's instructions only | 2 | 0 |

26% of the MUSTs block a pull request. Of the 37 in the shape-only and prose-only rows, about 17 could be
checked by a script and are not; 13 are inherently a human's call. Unenforced ones that
matter: version pinning, the ban on rewriting an Accepted record, "a fact has one home"
(only declared facts are compared), and the definition-of-done clause, which nothing reads.

- **The public wording outruns this.** "The framework enforces that" (`README.md:47`,
  `llms.txt:8`) holds for one direction of four: code to spec. "Leave only when DoD is met"
  (`README.md:182`) has no check behind it. `llms.txt:45-47` states the limits honestly; the
  README and the landing page do not carry that paragraph.
- **Seven of the eleven guards in the manifest have no step in a shipped workflow.** They run
  only through `self-verify.mjs:843`, and drop out silently when the script is absent.
- **Enforcement nothing in the spec asks for:** sprint-guard, backlog-archive-check,
  discovery-outcome-check and the required record sections have no MUST behind them.
- **`node` is on the `core` profile**, so its coupling check is advisory, while its own
  `AGENTS.md` says otherwise; `stack-check-all` is not run in its CI.

### P1 - adoption, measured once

One trial: an agent adopted a nine-file HTTP service by following the README and quick start
literally, with no human present (every answer assumed, the ping skipped). Not a usability
study; one data point.

- **A correct adoption fails its own guard.** `docs/quick-start.md:56` and `README.md:265`
  put the checkout in `.repository-standards/`; `elicitation-provenance.mjs:80` does not skip
  that directory, scans the standard's own files and fails. (**run**, **re-checked** at
  source.) First verdict by the book: drift 1, 99%, one guard red.
- **"100% adopted" and the first feature is blocked.** Specs seeded by the entry skill carry
  no `## Clarifications` section and a `[NEEDS REVIEW]` marker, and
  `standard/scripts/spec/check-spec-clarified.sh` rejects them. (**run**)
- **Cost:** 98 files and 19,919 lines added to a nine-file repository; 31 files and 3,419
  lines for the owner to read; 26 questions, 9 of them with no declared question point.
  The first feature after adoption: 11 files changed for 7 lines of code.
- **Four different entry prompts** (`README.md:25`, `:99`, `:266`, `quick-start.md:60`); the
  "Quick start" link at `README.md:11` leads to the docs index; the manifest defaults to the
  `scale` profile.
- What worked: guard output is readable, and the specs derived from code surfaced a real bug
  and a missing auth check in the trial service.

### Skills (P1 and P2)

All 23 skills were read in full (**source**): 2 P1, 19 P2, 17 P3.

- **P1: `spec-specify` can overwrite an existing spec.** `SKILL.md:106` sets the target to
  the matched capability's directory and `:114` copies the blank template to its `spec.md`
  unconditionally. Line `:105` says a matched capability belongs to `spec-update`, but does
  not say stop. (**re-checked**)
- **P1: `record-run` publishes the session without asking.** `skills/record-run/SKILL.md:79-85`:
  "Show it once, then send. No question." Consent is taken once at intake; the claim that the
  author can close the pull request before anyone reads it does not hold for a public
  repository. (**re-checked**)
- P2: a deferral passes the gate in `SPEC.md:105-106` and blocks it in
  `spec-clarify/SKILL.md:156-157`; `spec-reconcile` writes an `## Open questions` section the
  gate rejects; no skill ever writes `ready-to-develop`; `spec-specify` says it does not ask
  and then asks three mandatory questions; `spec-clarify` says one at a time and batches four;
  no skill writes the backlog archive the docs say `sprint-close` maintains; `pre-pr-review`
  tells the agent to run `git rebase -i` and omits two checks CI runs; the question tool and
  the hook exist in one agent product only, with no headless path; the loop has no explicit
  hand-off after plan, tasks or implement, and scaffolding stays behind.
- Weight: about 54,000 tokens for the 21 shipped skills, 89,500 with the entry skills; one
  feature loop loads about 25,000. The entry skill on an existing repository is about 43
  steps and 30 to 40 human turns (estimate). Merge candidates: the two record writers;
  impact into update; plan with tasks; review into reconcile; the three sprint skills.

### Starter, booted locally

All **run**, on a copy.

- **P1: the advertised standalone build does not work.** `starter/README.md:20` and
  `apps/web/next.config.ts:42` ship `output: "standalone"`; `packages/auth/src/index.ts:34`
  resolves the database relative to the working directory, so the standalone server opens an
  empty database and every gated route returns 500; static files return 404. (**re-checked**
  at source.) The ordinary `next start` path works.
- **"No setup, `test:all` proves it" (`node/README.md:88`) does not hold:** it needs a
  Postgres container and a Chromium download.
- The nine read-only findings, all confirmed: the build cache hit served the previous
  `API_ORIGIN`; a new client got 429 after 310 requests by others; an `enum` passed typecheck,
  build and tests and failed at runtime; the server exited 0 silently from a path with a
  space, and from a symlinked path; production booted on the public fallback secret with no
  warning; `/api/ready` returned 200 while `/api/me` returned 500; a type error in `e2e/`
  passed `check:all`; coverage has no threshold.
- P2: root `pnpm lint` exits 1 on a pristine copy (five format errors); a fresh database has
  no init step in the production path; the e2e workflow builds and then tests `pnpm dev`;
  with port 4000 taken, `pnpm dev` stays up and proxies to whatever is listening there.

### Tools the first pass skipped

- P2: `tools/docsite.mjs:301-303` applies emphasis inside URLs: eight broken links, seven on
  the published sources page. (**run**)
- P3: the dashboard shows a record with no status as "Accepted"; discovery excerpts ship even
  with `--anonymise` (both **run**); `tools/docsite.mjs:1924` deletes its output directory
  recursively without validating the path (**source**).
- About 30 merged pull requests show a final `gates` failure, not only release cuts. Causes
  and override use were not examined, so this supports point 3 above without proving it.

### Still not done

One adoption by an agent is not three by strangers, and no person judged whether real spec
changes describe their code changes; point 1 above stands unmeasured. `page.js` in the
dashboard was searched for HTML sinks, not read line by line. The hook dispatcher's
behaviour without `jq` was not settled.

## What is done well

- Every action is pinned by commit SHA in all three workflow trees; runners and Node versions
  are exact.
- Publishing uses OIDC with provenance and no stored token; `node` refuses to publish when the
  manifest and `VERSION` disagree.
- No committed secrets; no `pull_request_target`; npm `files` allowlists are tight and there
  are no lifecycle scripts.
- The gate runner refuses instead of skipping, and CI runs only the runner, so the local and
  CI lists cannot diverge.
- The zero-dependency claim holds across `standard/scripts`, `bin` and `tools`.
- self-verify normalises line endings, keeps exceptions in the denominator and reports
  "not run" instead of counting it as a pass.
- The starter API is default-deny with revocable sessions, redacted logs and validated
  environment; dependencies are pinned exactly and the lockfile keeps the Linux binaries.
- `docs/facts.json` keeps every declared number consistent, and no relative link in the public
  documents is broken.
- The landing page loads no external fonts, scripts or trackers.

## Suggested order

1. Items 6 and 7: settings, minutes of work.
2. Items 4 and 5: close the publish path and claim the unscoped name.
3. Items 1 to 3 with their fixtures, released as a guard fix.
4. Items 8 to 10: make the public claims true, write the 1.1.0 note.
5. The remaining P1 items, then P2 by area.
