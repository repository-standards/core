# How this repository runs itself

This project is run by the standard it publishes. Its specs, its decisions and its backlog
are files in this repository, and its own guards fail its own pull requests. One source of
truth, here too.

This page is the tour.

## Two zones

| | What it is |
|---|---|
| `standard/` | the tree an adopter receives, written at the paths it will have in their repo |
| everything else | this project's own life: its docs, its site, its tooling, its specs |

There is no second copy to keep in sync. The tree is written where it lands
([ADR-014](decision-records/ADR-014-one-authored-tree.md)), and `tree-check` fails the build
if our own material leaks into it, or if the manifest promises a file the tree does not
have.

## What each directory is

```
repository-standards/
├── standard/            the tree an adopter receives, at client-repo paths
│   ├── AGENTS.md            what their agent loads first
│   ├── specs/               their capability specs live here
│   ├── scripts/             the guards, copied in and run by their CI
│   └── .claude/skills/      the lifecycle, as procedures
│
├── docs/                this project's documentation
│   ├── method/              the manual adopters read FROM HERE, never copied
│   ├── tree/                one page per shipped path
│   ├── decision-records/    our own ADRs
│   ├── open-questions/      calls made on judgment, held open on purpose
│   └── case-studies/        times the loop caught something, and times it did not
│
├── specs/               our own capability specs - the tooling you are using now
├── tools/               the checks this repo runs on itself; never shipped
├── skills/              the transition skills; run from a checkout, against your repo
└── site/                the landing, plus the generated docs
```

Three of these need a sentence.

**`docs/method/`** is the one part an adopter reads from here and does not receive. Every
adopted repo points at the latest version, so there is one method, not one fork per
repository ([ADR-023](decision-records/ADR-023-method-docs-live-beside-the-tree.md)).

**`docs/tree/`** explains each shipped file from here, so the explanation is not a copy
left in your repository.

**`skills/`** never ships. `align-to-standards` runs from a checkout of this repository
against yours.

`site/docs/` is generated and gitignored. Do not edit the HTML there.

## The standard, applied to itself

Each of these is readable here:

- **[Our capability specs](../specs/verify-engine/spec.md)** - buildable specs for real
  tools.
- **[Our decision records](decision-records/README.md)** - what each one settled and what
  it rejected.
- **[Our open questions](open-questions/README.md)** - calls we made on judgment and are
  still unsure about.
- **[Our roles](roles.md)** - who this is built for, with the primary one marked.
- **[Our case studies](case-studies/README.md)** - times the loop caught something, and
  times it did not.

The backlog and the changelog are plain files at the root.

## What this repository does not do

**It does not run the shipped workflows.** The `.github/` files under `standard/` are
templates and never run here. This project's own checks are listed in `tools/gates.yml` and
run by `.github/workflows/checks.yml`.

**It does not carry a technology opinion.** The core is stack-agnostic. Anything about
TypeScript, Node or another ecosystem belongs to a [stack repository](ecosystem.md).

## Why this matters to you

A standard its authors do not follow is just a document. So the claim here is small and
checkable: the tree you would adopt passes its own `self-verify` on every pull request,
our specs are coupled to our code by the same guard we ship, and every decision behind the
tree is written down and linked.

If you find a place where that is not true, it is a bug. Please open an issue.
