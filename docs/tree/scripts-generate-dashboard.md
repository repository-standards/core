Turns the repository's work state - backlog, sprints, decisions, specs, changelog - into
one page anyone can open, without reading a single markdown file.

> **Example.** Your product owner asks "what are we working on, and what is blocked?". You
> tell the agent *"show me the backlog"*. It builds this page and opens it in your browser at
> `http://localhost:9675`, refreshing as the files change. Nobody retypes the backlog into
> chat, and nobody keeps a second board in sync.

![The dashboard of this project](/dashboard-preview.png)

**See a live one:** [this project's own dashboard](https://repositorystandards.com/dashboard/).

## What it is for

People who never open the repository: product, management, a client. Everything on the page
is read from committed files, so it is always as current as the last merge.

- **Locally:** say *"show me the backlog"*, or run
  `node scripts/generate-dashboard/index.mjs --serve`.
- **Published:** `.github/workflows/dashboard.yml` builds it on demand and publishes it to
  GitHub Pages. Add `--lock` to put it behind a password, which the workflow requires when
  the repository is private. Host it anywhere else the same way - it is one static file.

## What it is not for

Changing work. The page writes nothing back; to add or move work you talk to the agent, and
the files change. A second place where work is tracked is how a board starts lying.

## Decisions behind it

- A projection, never a second tracker - specified in
  [Dashboard](../../specs/dashboard/spec.md).
- [ADR-053](../decision-records/ADR-053-the-backlog-view-does-not-carry-the-archive.md) - the
  view shows what is still owed, not the archive of what is done.
