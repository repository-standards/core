# Dashboard - the work state as one static page

**Spec tier:** buildable
**Serves:** `Owner` - reads outcomes, and the dashboard is where they read them without opening a record; `Product owner` - sees what is next, what is blocked and which specs still have questions open; `Adopting lead` - publishes the page and decides who may read it.
**Status:** in-refinement
**Success metric:** Retention - a team that can see its own state without asking an agent keeps the files that state lives in current.

## Purpose

`standard/scripts/generate-dashboard/` renders a repository's work state - backlog, sprints,
decisions, specs, changelog, ideas, open questions, discovery - as one self-contained HTML
page. It is a **projection**: everything on it is read from committed files, it writes nothing
back, and two runs over the same input produce the same bytes. The page is never a second
place where work is tracked, so it can be thrown away and rebuilt at any time.

## Clarifications

### Session 2026-12-20

Retrofitted: this spec was read off the shipped implementation (`index.mjs`, `src/page.js`,
the shipped `dashboard.yml` and core's `pages.yml`) rather than written ahead of it. The scope
and the acceptance criteria were suggested by the agent and accepted by the owner for later
verification.

- Q: What is in scope, and what is explicitly out? -> A: Suggested, to be verified (provisional): collecting the state from committed files, rendering one HTML file, the freshness contract, the `--lock` build, the publication gate, the cross-repo switcher and the Needs review section are in; editing work from the page, per-person access, aggregating several repositories into one view and defining the backlog or sprint formats are out.
- Q: What must be true for this to count as done? -> A: Suggested, to be verified (provisional): the criteria under Acceptance criteria.
- Q: Is the page allowed to keep state of its own (a cache, a database, a hand-edited file)? -> A: No. It reads committed files and git metadata only; the one file it writes besides the page is `state.json`, which describes the build, not the work.
- Q: Does the page read `docs/backlog-archive.md`? -> A: No, at either profile ([ADR-053](../../docs/decision-records/ADR-053-the-backlog-view-does-not-carry-the-archive.md)).
- Q: Who decides whether the page is published? -> A: The repository's visibility and one secret, in the workflow - never a default that publishes a private board (see Publication gate).
- Q: Should the cross-repo switcher aggregate several repositories into one page? -> A: No. It links each repository's own dashboard; nothing is fetched across repositories (the same-origin path pattern of [ADR-031](../../docs/decision-records/ADR-031-one-domain-surface-first-urls.md)).

### Session 2026-12-23

The owner delegated the verification. An agent checked every statement here against the
generator, the workflows, the tests and a real build of this repository, and corrected what was
false. The result is provisional until the owner has read it, so the status stays `in-refinement`.

- Q: Does the scope hold? -> A: Yes, unchanged (provisional). What was wrong was detail: what is read, what is watched, and how the workflow starts.
- Q: What does the page show for a decision record that names no status? -> A: "no status" (provisional). It used to show "Accepted", which reported an unconfirmed decision as one in force.

## Scope

- Collecting the work state from the files listed under Data contracts into one data object.
- Rendering that object into one HTML file with its stylesheet and code inlined.
- The freshness contract: `state.json`, `--watch`, `--serve`, and how an open page notices a newer build.
- The `--lock` build that encrypts the page for publication behind one password.
- The publication gate in the shipped `dashboard.yml` and core's `pages.yml`.
- The cross-repo switcher (`--registry`).
- Reading a backlog item: the closed row, the detail under it, the full-screen sheet on a phone, and the address of one item.
- The Needs review section: the files a human has not yet looked at, taken from the scan `self-verify` counts.

## Out of scope

- Editing work. The page has no write path; changing state means changing the files.
- Per-person access control. `--lock` is one shared secret; identity gates are the host's job (`docs/method/dashboard.md`).
- Aggregating several repositories into one view.
- Deciding what a backlog row or a sprint file must contain - that is the shipped `backlog.md` format and the sprint skills' contract; the dashboard reads them and skips what is absent.

## Job stories

- **JS-1.** When I want to know where the work stands, I want one page built from the repository itself, so I can read it without asking an agent to summarise files for me.
  - GIVEN the same checkout and flags WHEN the dashboard is built twice THEN the two pages are byte-identical. (AC: Deterministic build)
  - GIVEN a repository with no `docs/sprints/` WHEN the dashboard is built THEN the sprint tabs are absent rather than empty or invented. (AC: An absent source is skipped)
  - GIVEN a build with `--registry` WHEN the page renders THEN a switcher lists every registered dashboard and marks this one as here, so a reader can compare repositories in one family; without `--registry` no switcher renders. (AC: Switcher only when asked)
  - GIVEN files carrying a review marker WHEN the page renders THEN a Needs review section lists each with a link to the file and to the backlog row it names; with none it says nothing waits, and when the scan could not run it says the list was not counted. (AC: Needs review lists what self-verify counts)
  - GIVEN a blocked backlog item WHEN the list renders THEN its closed row shows the status and what it waits on, or that no reason was written. (AC: A row states its status)
  - GIVEN the backlog list WHEN the reader opens an item THEN its detail appears under its row and the rest of the list stays readable; on a phone it fills the screen instead and going back returns to the list. (AC: An item opens where it stands)
- **JS-2.** When the page is open while the work moves, I want it to update itself without losing my place, so I never read a state that has already changed.
  - GIVEN an open page served over http and a newer `state.json` WHEN the page next checks THEN it reloads and restores the scroll position, unless the reader is busy, in which case it asks. (AC: A stale page notices)
- **JS-3.** When the repository is private, I want publishing to need a decision, so the backlog never lands on a public URL by default.
  - GIVEN a private repository with no `DASHBOARD_PASSWORD` secret WHEN the shipped workflow runs THEN the page is a build artifact and the publish job does not run. (AC: A private board is not published by default)

## Core concepts

- **PROJECTION** - the rule that the page holds nothing the repository does not hold. It reads files and git metadata and writes only its own outputs. No source is ever modified, no git command moves a branch, and no network request is made at build time.
- **DATA OBJECT** - what `collect()` returns: `meta`, `backlog`, `items`, `sprints`, `timeline`, `entries`, `releases`, `decisions`, `questions`, `ideas`, `specs`, `discovery`, `needsReview`, `counts`. It is embedded in the page as JSON in a `script` element with id `work-data`; the page's code renders from it and from nothing else.
- **FINGERPRINT** - the first 12 hex characters of the SHA-256 of the data object. It covers the content, the commit and the branch, never the build time or the page's own code: building the same checkout again gives the same fingerprint, a new commit gives a new one.
- **REPORT** - a part of the page that answers one question from a named source (see Reports).
- **SWITCHER** - the header control listing the dashboards a stack registry names, with the one whose git remote matches this repository marked as here. Each entry carries a one-line description; the core's says what the project is for (`docs/positioning.md`: one source of truth, guarded by AI), not how it is checked, and changes with the positioning.

## Data contracts

The dashboard persists nothing between runs. It reads:

| Input | Required | What is taken |
|---|---|---|
| `backlog.md` or `docs/backlog.md` | no | the rows with an id in every table under an `Epic:` heading (`##` or `###`): id, type (default `task`), title, why, DoD, status (an empty or unknown one reads as `todo`), and the optional `cap`, `role` (or its old name `persona`), `owner`, `assignee`, `size` columns. The headings group the rows. A table anywhere else is not read, except the In flight one. |
| `docs/sprints/<team>/*.md` | no | each sprint's goal, dates, intents and, for a closed sprint, the outcome block `sprint-close` wrote. Files starting with `_` and `README.md` are skipped. |
| `docs/sprints/TIMELINE.md` | no | the schedule the Timeline tab draws. |
| `CHANGELOG.md` or `docs/CHANGELOG.md` | no | release headings and the entries under them. |
| `docs/decision-records/` | no | ADR and BDR files: number, title, status, date and every `##` section. Status and date are read from the metadata table, front matter, a `Status:` line or a `## Status` section; a record with none of them has no status, and the page says so. |
| `docs/ideas/` | no | each file's title, status and opening text, plus backlog rows of type `idea` that no file covers. |
| `docs/open-questions/README.md` | no | its table, plus backlog rows of type `open-question`. |
| `docs/discovery/<topic>/` | no | titles, stamps, counts, contradictions, and an excerpt of each dossier (up to 300 characters) and entry (up to 220); the entries' `##` sections in full only with `--with-discovery`. |
| `specs/<capability>/spec.md` | no | title, status, tier, who it serves, job stories, success metric, every `##` section, and the open markers of the clarify family, counted by the clarify gate's rule: a bare marker name in a code span is a mention, not a gap. |
| `VERSION` or `package.json` | no | the version shown in the masthead; `package.json` also gives the name and homepage. |
| `SPEC.md`, `.claude/skills/`, `CNAME` | no | counts and the public URL. |
| git (`config`, `rev-parse`) | no | repository name, commit and branch for the masthead and `state.json`. |
| `scripts/self-verify.mjs --needs-review` | no | the files carrying a review marker, each with its first heading and every marker block's backlog id and prose. Run as a child process beside the generator, so the page and the verdict read one scan; when it is absent or fails, the list is `null`, not empty. |
| `--registry <path>` | no | `{"stacks": [{"technology", "repo", ...}]}`. |

It writes, and only to the `--out` location (default `_dashboard/index.html`):

| Output | Shape |
|---|---|
| `index.html` | one self-contained page: stylesheet and code inlined, no external request. |
| `state.json` | `{ fingerprint, commit, branch, built }` beside the page. A locked build writes only `{ fingerprint, built }`, so the sidecar names nothing the ciphertext hides. |

## Interface contracts

```
node scripts/generate-dashboard/index.mjs [repo-root] [--out <file>] [--watch] [--serve [port]]
                                          [--anonymise] [--with-discovery] [--registry <path>] [--lock]
```

- `repo-root` defaults to the repository the script sits in (the parent of `scripts/`), whatever the current directory. Exit 0 on a written page; an unreadable `package.json` or registry is skipped, not fatal. A repository with no backlog items, sprints, changelog entries, decision records or specs exits 1, because an empty page there would look like a real answer.
- `--watch` rebuilds when a watched source changes (see Freshness contract); `--serve [port]` (default 9675) serves the page and `state.json`, nothing else, on loopback only and implies watching.
- `--anonymise` blanks assignees and sprint owners and turns `--with-discovery` off. It is not redaction: hand-written prose, discovery excerpts included, is reproduced as written.
- `--lock` requires `DASHBOARD_PASSWORD` (at least 8 characters) in the environment and exits non-zero without it. The page is encrypted with AES-256-GCM under a key stretched by PBKDF2 (600,000 rounds); salt and nonce are derived from the whole plaintext page, so a locked build is reproducible and a changed page never reuses them. The locked page's title is "Dashboard" and names no repository until it opens.

## Reports

Each report answers one question and names where its numbers come from. A report with no
source renders nothing rather than a zero. Two parts are always there: the Backlog tab, and Needs
review, which says that nothing waits or that the list was not counted.

| Where | Question it answers | Source |
|---|---|---|
| Reports - Planned against delivered | Did each closed sprint finish what it planned? | the outcome block of each closed sprint file in `docs/sprints/`, written by `sprint-close` |
| Reports - How fast the team really goes | How much does the team actually finish per sprint? | the same outcome blocks, across closed sprints |
| Worth a look (landing view) | What needs attention now? | specs with open clarify markers, specs with no job stories, and discovery topics with unreconciled or contradicting material |
| Needs review (landing view) | What was drafted or stubbed for a person to check, and where its backlog row is? | `self-verify --needs-review`; the count is in the section heading, since the page states no adoption percentage to put it beside |
| Specifications | Which capabilities are specified, and which are still blocked on a question? | `specs/<capability>/spec.md` |
| Timeline | When does each sprint run, and what is planned after it? | sprint files and `docs/sprints/TIMELINE.md` |

## Reading a backlog item

- A closed row states the item's status first, then its id, title, type (unless it is a task), epic or capability, owner and size. A `blocked` row also says what it waits on: the id and title from `blocked:<id>`, and the first two lines of the note. With neither, it says that no reason was written.
- Opening a row shows the rest of the record under it. The row is a button carrying `aria-expanded`; focus stays on it, it stays in view while its detail scrolls, and any number of rows may be open at once. Filtering the list does not close them.
- Every opened backlog item - the expanded row, the sheet and the dialog - ends with its key as plain text that one click selects whole. The key is what a reply quotes, and the row that also shows it is a button, whose text cannot be selected.
- At 760px wide or less the record opens as a full-screen sheet, because an expanded row would leave nothing of the list in view. Going back, Escape and the close button all close the sheet and return to the same place in the list.
- `#backlog/<id>` is the address of one item, in both forms. Opening it clears a filter that hides the row. An id the list does not hold opens the Backlog tab.
- A record with no row in the list - a sprint card, a closed item, an idea - opens in a dialog.

## Freshness contract

- The page carries its own FINGERPRINT and names the commit it was built from in the masthead, so a copy opened anywhere says which state it shows.
- Served over http, an open page fetches `state.json` every 45 seconds and whenever the tab becomes visible. A different fingerprint means a newer build: the page reloads and restores the scroll position and the open backlog rows, staying on the tab being read. When the reader is busy - a record open in the view being read, the search focused, text selected - it shows a banner and waits for the reader to choose.
- Opened as a file, the page does not poll and is a snapshot. Served with no `state.json` beside it, it checks, finds nothing and stays as it is.
- `--watch` watches the backlog, changelog, product, sprint, decision, idea, question, discovery and spec sources and the main root documents, and rebuilds on change. A change to `VERSION`, `package.json`, `SPEC.md`, the skills or git alone shows on the next rebuild. It never runs a git command that changes anything: a stale page is a display problem, not a reason to move somebody's branch.

## Publication gate

- The shipped `standard/.github/workflows/dashboard.yml` is started by hand (`workflow_dispatch`; a repository adds a push trigger if it wants one), builds the page and uploads the page as an artifact readable by whoever can read the repository.
- With a `DASHBOARD_PASSWORD` secret the build is `--lock`ed and reports `locked=true`.
- The publish job runs only when the repository is public or the build is locked. A private repository without the secret never publishes, whatever the Pages setting says.
- Core's own `.github/workflows/pages.yml` builds core's dashboard, and that of every registered stack it can fetch, into the one site deployment, passing `--registry stacks.json`.

## Invariants

- The generator MUST NOT write anywhere but its `--out` location and the `state.json` beside it.
- The generator MUST be dependency-free (Node built-ins only), and the page MUST make no external request.
- The same checkout built with the same flags MUST produce the same page, byte for byte, including under `--lock`.
- Two different pages MUST NOT be encrypted with the same salt and nonce.
- A decision record that names no status MUST NOT be shown with one.
- A source the repository does not have MUST be skipped, never filled with invented or zero content.
- The page MUST NOT read `docs/backlog-archive.md`.
- The page MUST NOT scan for review markers itself; it shows what `self-verify --needs-review` reports, and MUST NOT render a scan that did not run as an empty list.

## Acceptance criteria

- **Deterministic build.** GIVEN a fixture repository WHEN the generator runs twice into two locations THEN the two `index.html` files are identical, with and without `--lock` (`tools/dashboard-status-test.mjs`).
- **An absent source is skipped.** GIVEN a repository with a backlog and no `docs/sprints/` WHEN built THEN the data object has no sprints and the page shows no sprint tabs (`tools/dashboard-status-test.mjs`, `tools/dashboard-backlog-rows-test.mjs`).
- **A record without a status says so.** GIVEN a decision record that names no status, or leaves the cell empty, WHEN built THEN the page shows "no status" and never "Accepted" (`tools/dashboard-status-test.mjs`, `tools/dashboard-backlog-rows-test.mjs`).
- **A row states its status.** GIVEN items that are in progress, blocked by another item, and blocked with no reason WHEN the list renders THEN each closed row names its status, the second names what it waits on and why, and the third says no reason was written (`tools/dashboard-backlog-rows-test.mjs`).
- **An item opens where it stands.** GIVEN the list WHEN two rows are opened THEN both details show under their rows and the address names the last; GIVEN a phone WHEN a row is opened THEN a sheet opens, and going back or closing it returns to `#backlog` (`tools/dashboard-backlog-rows-test.mjs`).
- **A stale page notices.** GIVEN an open page whose fingerprint differs from the served `state.json` WHEN the check runs and the reader is not busy THEN the page reloads; if busy THEN a banner offers Refresh and Later; a page opened as a file never checks (`tools/dashboard-backlog-rows-test.mjs`).
- **A locked page gives nothing away.** GIVEN `--lock` WHEN built THEN the page opens with its password, names no repository before that, and a change to the page's own code changes the salt and nonce; without a password of 8 characters nothing is written (`tools/dashboard-status-test.mjs`).
- **A private board is not published by default.** GIVEN a private repository and no secret WHEN `dashboard.yml` runs THEN the publish job's condition is false (`tools/dashboard-status-test.mjs`).
- **Switcher only when asked.** GIVEN no `--registry` WHEN built THEN no switcher renders; GIVEN one THEN every valid entry is listed and this repository is marked as here (`tools/dashboard-status-test.mjs`).
- **Role vocabulary.** GIVEN backlog rows carrying `persona` and `owner` columns WHEN built THEN each item carries them (`tools/dashboard-roles-test.mjs`, `tools/dashboard-status-test.mjs`).
- **Needs review lists what self-verify counts.** GIVEN fixture repositories with marked files, with none, and with a marker quoted in a fenced block WHEN built THEN the page lists exactly the files `self-verify --needs-review` reports, each with its backlog id, an empty list when nothing is marked, and `null` when the generator has no `self-verify` beside it (`tools/dashboard-needs-review-test.mjs`).

## Open questions

None known.
