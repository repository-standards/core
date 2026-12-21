# The dashboard - one page for people who never open the repository

Markdown in a repository is the right home for the work and the wrong thing to hand a
sponsor, a client or somebody who joined on Monday. The dashboard turns the
[backlog](tracking-work.md), the [sprints and the timeline](sprints-and-timeline.md), the
decision records, the specs and the changelog into one page anyone can read.

![The dashboard of this project](/dashboard-preview.png)

See a live one: [this project's own dashboard](https://repositorystandards.com/dashboard/).

## Open it

```
> show me the backlog
```

`show-backlog` builds the page, serves it at `http://localhost:9675` and tells you the two
or three numbers that answer your question. The page rebuilds when the files change.

"What are we working on", "where do things stand" and "what is left" start the same thing.

Without the agent:

```
node scripts/generate-dashboard/index.mjs            # writes _dashboard/index.html
node scripts/generate-dashboard/index.mjs --serve    # serves it and rebuilds on change
```

The generator is an optional part of the standard, so a repository may not have it. It
needs only Node - no install, no dependencies.

## What it is, and is not

It is a view, never a second place the work is tracked. Everything on it is read from
committed files, so it is as current as the last merge. It writes nothing back. To add or
move work you talk to the agent, and the files change.

The output is one self-contained HTML file. Keep `_dashboard/` in `.gitignore` - anyone can
rebuild the page from the commit.

## Share it

The page contains nothing the repository does not already contain. So who may see it
depends on who may read the repository.

**Public repository:** publish it. Sending a link beats writing a status email.

**Private repository:** do not put the plain page on GitHub Pages. Pages on a private
repository is served publicly unless the organisation is on Enterprise Cloud with access
control. Lock the page first:

```
DASHBOARD_PASSWORD='...' node scripts/generate-dashboard/index.mjs --lock
```

`--lock` encrypts the page at build time. The reader types the password and their browser
decrypts it, so the host needs no login of its own. It is one shared password, not
per-person access: to remove one reader you change the password and rebuild. If you need
per-person access, host the file behind a login you already have.

Two more flags are worth knowing:

- `--anonymise` drops assignees and sprint owners from the page. Text you wrote by hand is
  kept as written.
- `--with-discovery` includes the full text of discovery notes. It is off by default,
  because those notes quote named people.

## Deploy it

The standard ships `.github/workflows/dashboard.yml`. You start it by hand; add a push
trigger if you want the page live on every merge. What it does depends on the repository:

- **Public:** builds the page and publishes it to GitHub Pages.
- **Private, with a `DASHBOARD_PASSWORD` secret:** builds a locked page and publishes that.
- **Private, no secret:** stops at a build artifact that only people with access to the
  repository can download.

So turning Pages on cannot leak a private board by accident.

The full contract is in the [dashboard spec](../../specs/dashboard/spec.md), and the
generator's own page is [here](../tree/scripts-generate-dashboard.md).
