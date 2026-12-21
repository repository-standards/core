# How it fits together

There are two kinds of repository. The **core** keeps specs, decisions and knowledge in one
place, coupled to the code. A **stack** adds what is true for one technology.

Think of navigation and maps. The core is the navigation: it knows how to guide a
repository, compare, propose waves, verify and count drift. A stack is a map: the picks,
the reference configs and the migration notes for one technology. Adding a technology
means adding a map, never a second engine.

## The pieces

| Repo | Role | Carries |
|---|---|---|
| [repository-standards/core](https://github.com/repository-standards/core) | the method and the engine | `SPEC.md` (the numbered rules), the shipped tree (`standard/`), the align skill, `self-verify`, the stack registry (`stacks.json`) |
| [repository-standards/node](https://github.com/repository-standards/node) | the Node/TypeScript stack | `stack.manifest.json` (what compliant means), `DECISIONS.md` (why), `starter/` (a working reference), `ADAPTING.md` (how to get from yours to ours) |

A stack is official when the core lists it in `stacks.json`. The align skill reads only
that file.

## What a run looks like

Everything starts from the core.

```
> adopt this new repo to repositorystandards.com
```

**A new repo with a stack.** The agent runs the interview (product, roles, first decision
records), copies in the stack's `starter/` and its `stack.manifest.json`. The repo is born
aligned to both.

```
> bring this repo onto the standard - read what is here first, and show me the plan before you change anything
```

**An existing repo.** The agent detects the technology from the repo itself
(`package.json`, `pyproject.toml` and the like), offers the registered stack, and walks the
repo there in waves: protection first (supply-chain policy, pins), then lint and
strictness, then tests, then CI. Conflicts are resolved through the stack's `ADAPTING.md`,
and every wave ends with your own build green.

**No stack for your technology.** The agent says so. It offers a researched best-practices
document as the repo's own record and, with your consent, files a stack request on the
core repo so the demand is counted
([ADR-021](decision-records/ADR-021-adoption-feeds-the-standard.md)). The core part of the
adoption carries on unchanged.

**Afterwards.** The repo carries both manifests, and `self-verify` reports one drift number
across both.

## Adding a stack

A stack repository is four things, and no engine:

1. `stack.manifest.json` - the same schema as the core manifest, plus `technology` and a
   pointer back to the registry. The link is for discovery, never a version requirement
   ([ADR-022](decision-records/ADR-022-stacks-linked-not-version-locked.md)).
2. `DECISIONS.md` - per topic: the pick, a short why, the way out.
3. `starter/` - a working reference that its own CI boots.
4. `ADAPTING.md` - per entry: the target repo already has something here, so how do we get
   from theirs to ours without breaking their build?

Then one line in the core's `stacks.json`. Once that is merged, the align skill starts
offering the stack.

The policy: one stack per technology. Variation is a profile or an adoption mode inside
the stack, never a sibling repo. A stack keeps a named owner and a live boot CI, or it is
delisted.

## Sites

Every repository in the ecosystem may have its own site, in its own scope. The core
explains the method. A stack explains its picks and its starter.

The generator lives in the core, and a repo describes its site as data in
`site/site.config.json`: brand, top bar, page map. One form, many sites, no copied
generators. A stack earns a site when its content justifies one. Until then GitHub renders
its markdown just fine.
