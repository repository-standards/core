# Full audit - 2026-12-22

> **Status: awaiting human review.** Nothing in this report has been acted on. It is tracked
> by the `AUDIT-1` row in [`backlog.md`](../../backlog.md); that row closes when a human has
> read every finding and each one is fixed, filed as its own row, or rejected with a reason.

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
  Chromium (read only, `node/README.md:89-90`).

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
`CHANGELOG.md` is 485 KB, and 19 versions shipped in two days. Recommendation, as a decision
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
4. **Building has outrun validation.** 73 decision records, 28 rules, 21 skills and 19
   versions in two days, while the FAQ says there is no public adopter and the README claims
   one. Suggested: stop adding, and watch three people who have never seen the product adopt
   it, noting where each one stops.
5. **The competitor is not another framework.** It is one instruction file and a docs folder,
   which cost nothing. Nothing here says what the five-file version of the standard gives over
   that. The `minimal` profile under "Adoption cost" is therefore closer to a precondition
   than an option.
6. **"Guarded by AI" promises more than is there.** The agent hooks are defeated by quoting a
   subcommand. "Catches accidents" is the claim the code supports.

What a second audit should do differently: run a real adoption on a fresh, unrelated
repository from nothing and time it; try to cheat every one of the 11 guards on purpose, one
"pass it without doing the work" attempt each, instead of finding bypasses by chance; boot the
starter locally; and have a second reviewer re-read every finding marked read only.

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
