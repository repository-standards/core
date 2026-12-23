# Provisional decisions waiting for the maintainer - 2026-12-23

Everything below was decided and done without the maintainer, on his instruction to finish what
could be finished and hand back the calls for review. Each line is a call he can reverse. The
backlog row `REVIEW-PROVISIONAL-1` closes when he has read the list.

Nothing here was checked by a second reader. The work was done by agents and gate-checked; the
full gate set passed on the branch that landed it.

## Calls that change what an adopter meets

1. **A closed sprint is strict.** `sprint-guard` fails a closed sprint holding any row that is not
   `done` or `split:<id>`, unless its outcome names the row as returned. An adopter with old
   closed sprints may see new failures after updating.
2. **`sprint-close` writes the archive.** The skill gained the step the docs already promised: one
   archive line per `done` row, then `backlog-archive-check`. No guard checks that it happened.
3. **`spec-clarify` has a fallback without the question tool.** One plain-text question per turn,
   recorded the same way. Where the elicitation hook is wired the spec write is still refused;
   the skill says to stop and say so.
4. **The adoption report lists specs still marked for review** next to the percentage.
5. **`self-verify` says when it could not compare against the shipped manifest.** A note, not a
   warning; the drift number does not move.
6. **Choosing a profile is about reach, not headcount** in `standard/AGENTS.md` and the intake
   procedure. Both said "solo = core, team = scale", against ADR-040. The default stays `scale`.
7. **A dashboard record with no status shows "no status"**, never "Accepted". Status is also read
   from front matter, a `Status:` line or a `## Status` section.
8. **A locked dashboard derives its salt and nonce from the whole page**, not the data alone. Two
   builds of new page code over the same data used to reuse a key and nonce. Existing locked pages
   get new bytes on the next build.
9. **The dashboard counts open markers the way the clarify gate does**, so a marker quoted in code
   no longer blocks a finished spec. A malformed `package.json` is skipped with a message.

## Calls about this repository

10. **The dashboard spec is verified and its review marker is gone.** 17 scope and acceptance
    statements held; about a dozen statements in the detail sections were wrong and now say what
    the code does. The spec stays `in-refinement` until the maintainer reads it. Untested and left:
    `--serve`, `--watch`, the two workflow builds, layout details.
11. **Discovery excerpts ship on the dashboard by default**, also under `--anonymise`, and can
    quote named people. Documented, not changed. Worth a decision.
12. **Seven rules moved out of records into method pages**; six stay in their record as part of
    the decision; one split. The table is in
    [the record audit](2026-12-23-decision-records-scope.md). `SPEC.md` did not change.
13. **ADR-005 is revised by ADR-052**: an update reads the file diff between two versions; the
    manifest diff is an index.
14. **The two cases for a repo with its own decision process coexist**: it chose the standard's
    mechanism and gets pointer records, or it kept its own and records an exception. `onboard.md`
    now says which is which. Neither text said so outright; this is a reading.
15. **A registered stack's site is built from a commit named in `stacks.json`** (`siteCommit`),
    and the deploy fails without one. Every update of a stack's pages now needs a pull request
    here. The pinned commit was taken as the stack's head, not read.
16. **The site gained a canonical link, an icon, `robots.txt`, a sitemap under `/docs/`, and a 404
    page.** `previous.html`, `README.md` and `site.config.json` are no longer published. The icon
    is the logo mark on a dark square.
17. **The docs generator refuses to delete an output directory it did not write**, and no longer
    applies emphasis inside URLs.
18. **GitHub Release bodies come from the changelog section** (ADR-069 revised).
    `RELEASE-NOTES.md`, stale since 1.0.21, is deleted.
19. **The adoption counter is bounded**: 20 requests a minute per address, 100 stored rows a day.
    The numbers are a guess. A filled daily cap blocks real pings until midnight UTC. **Not
    deployed** - the rate-limit binding syntax in `wrangler.toml` was written from memory; without
    the binding the worker still counts and only the daily cap applies.
20. **Private names are out of public files**: the example value in the elicitation points, two
    tool comments, a changelog paragraph, the record index, one shipped script comment, one idea.
    The recorded transcript fixture still carries a private project's text (roles, a first name, a
    ticket key, a session id); scrubbing it means re-recording it.
21. **What the guards do not catch is written down once**, in
    [`docs/method/self-verify.md`](../method/self-verify.md): a forged `human` ledger row, a
    verifier edited in the pull request it judges, a manifest entry deleted without the package, a
    script that writes to a database.
22. **"Drift 0 is a floor" is in the README and on the landing page.**

## Calls in the `node` repository

23. **Linear history is required on `main`** (branch protection; nothing else changed).
24. **Publishing waits for the checks.** `npm-publish` calls `spec-guard` and needs it. `boot` and
    the secret scan are not in that gate.
25. **The weekly schedule left the file that holds the required check `boot`.**
26. **`vitest.config.ts` is no longer required by the stack.** This reverses a row closed on
    2026-12-21. The manifest has no way to say "only where vitest is a dependency"; the real fix is
    a condition on file entries in the core.
27. **`node` is aligned to the current standard**, profile `core` carried forward without asking
    again.

## Left open, on purpose

- **Three checks have no numbered rule**: sprints (ADR-028), the backlog archive (ADR-051; its
  script cites R15, which does not mention an archive), discovery (ADR-066). Adding rules changes
  what an adopter owes, so none was added.
- **`specs/elicitation/spec.md` does not state that a move across two work trees is refused**
  (ADR-060); the rule lives in the record and the guard.
- **The docs generator escapes `&` twice in link targets.** One published link is affected.
- **The stack's landing page has no canonical link**; it is authored in `node`.
- **Rows that stay `blocked` or `parked`**: publishing posts, videos and channel listings (public,
  under the maintainer's name), the operate templates (wait for an adopter), the profile and
  second-stack evidence (wait for a real repo), two parked ideas.
- **Account settings only the maintainer changes**: a protected environment for publishing in both
  repositories, branch rules enforced for administrators, two-factor enforcement for the
  organisation, registering the unscoped package name.
