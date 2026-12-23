# Adoption - the path a repo walks to reach the standard

Adopting means moving what your project knows into the repository, next to the code, and
turning on the checks that keep it true. It is a fixed path of seven gates. Each gate leaves
a file you can point at, and the path ends with a counted backlog and a green `self-verify`.

A new repo and an old one walk the same gates. In a new repo the agent interviews you. In an
existing one it reads the code first and asks you to confirm what it found.

## What to say

A brand-new repo:

```
> adopt this new repo to repositorystandards.com
```

An existing repo with history:

```
> bring this repo onto the standard - read what is here first, and show me the plan before you change anything
```

You want the number before you commit to the work:

```
> how far is this repo from drift 0? count the work, do not do it
```

A gate does not fit your repo:

```
> we have no separate ops repo, so the runbooks gate lands differently here - record the deviation
```

Already adopted and the standard moved? That is an update, not an adoption. Say "update me
to the latest" and `update-to-latest` applies only what changed and keeps your recorded
deviations.

## The gates

| # | Gate | New repo | Existing repo | What it leaves |
|---|---|---|---|---|
| 0 | Intake | you say what this is and what you want done: adopt, assess only, or update | the agent scans the repo and its own rules first, then asks only what is not already answered | `docs/adoption-intake.md`, a `docs/PRODUCT.md` draft |
| 1 | Roles | you name the actors and their permissions | candidates are read from the auth model, UI and API, then confirmed with you | `docs/roles.md` |
| 2 | Vision or assessment | goals, non-goals, what success looks like | the eight-pass [repo assessment](repo-assessment.md) | product goals, or `docs/adoption-assessment.md` |
| 3 | Decisions | you pick from the [decision checklist](checklist.md) | what the code already chose is recorded after the fact | the first ADRs and BDRs; the rest queued |
| 4 | Capabilities and specs | slice by domain, write the first specs | map what exists, then write specs from the code | `specs/<capability>/` |
| 5 | Backlog | known work becomes items | every missing spec, unrecorded decision and known drift becomes an item | `docs/backlog.md` with a task count |
| 6 | Verify | - | - | `.standards-version`, the manifest, drift 0 |

The gates close in the order 0, 2, 1, 3, 4, 5, 6: roles need the vision or assessment to
point at, and every later gate names a role.

Three things are fixed:

- **No specs before confirmed roles.**
- **No recorded decisions before intake and assessment.**
- **Every gate leaves its file.** The intake and assessment files are required entries, so
  a missing one is drift. The assessment and the backlog count are also checked for shape.
  The rest of the gate order is enforced by reading, not by a script
  ([ADR-048](../decision-records/ADR-048-gate-artifacts-are-read-for-shape-not-presence.md)).

Everything else is a judgment call: which decisions this repo needs, which capabilities to
spec now and which to queue, what to skip. Skipping is fine. Skipping silently is not - a
skip is one recorded line or a backlog item.

**You can stop after the assessment.** "Tell me where I stand and give me the plan" ends
with the health report and the number, and nothing changed.

**Intake can also end the run.** If the repo's own rules forbid agent contributions, the
agent stops and says so. If they require something the standard forbids, you get both
sides named and you decide.

Both directions run through the
[`align-to-standards`](../../skills/align-to-standards/SKILL.md) skill, from a checkout of
repository-standards.

## Count the work first

Adoption goes in slices, never in one pass. So before anyone commits, gate 5 gives you the
size of the job:

```
Alignment scope for <repo> -> standard@<version>
  specs to write / raise to buildable ....  12
  decisions to record (ADR/BDR) .........   5
  drift to reconcile ....................   3
  guards / structure to install .........   4
  ---------------------------------------------
  24 tasks to full alignment
```

That number is the go or no-go, and the roadmap. Adopt the money paths first and leave the
rest queued. Every item also names the role that must act, so the count says whose work it
is, not just how much. See the [backlog format](../../standard/docs/backlog.md).

## Core or scale

One standard, two profiles. **Core keeps knowledge alive. Scale carries it to someone who is
not in the room.**

It is about reach, not headcount. Answer yes to any of these and the repo is `scale`:

- work is handed off to someone who cannot ask the person who wrote it;
- someone contributes from outside: a vendor, a rotating team, an outside contributor;
- someone outside the repo follows the state of the work;
- the people you release to are not the authors;
- the product is for users nobody here is.

Two people at one desk are `core`. One person shipping a library to strangers is `scale`.

| At `scale` only | What it is for |
|---|---|
| `CONTRIBUTING.md`, `.github/pull_request_template.md` | contribution rules for people who cannot be told in person |
| `docs/journeys`, `docs/research`, `docs/analytics.md` | designing for, and measuring, users nobody in the repo is |
| `docs/sprints`, `scripts/sprint-guard.mjs`, the `sprint-guard` guard | a team agreeing what it committed to, and by when |
| the `spec-guard` guard blocking | at `core` the same guard runs and advises |

`node scripts/self-verify.mjs --profile core` prints how many entries it skipped, and today the answer is 9.

CI, `docs/roles.md` and `docs/ARCHITECTURE.md` are required at both profiles. A core repo
that skips CI is at drift, not exempt.

A small team in between can declare `scale` and record an exception, with a reason, for
each document it does not carry. Or it can declare `core` and carry the extras it needs:
more than the profile asks is not drift. The guards cannot be excepted, so the real choice is
this: at `scale`, a pull request that moves a capability's code without its spec is
blocked. Switching later is a manifest flag, not a re-adoption
([ADR-011](../decision-records/ADR-011-one-standard-two-profiles.md),
[ADR-040](../decision-records/ADR-040-the-scale-profile-binds-on-reach-not-headcount.md)).

## After alignment: bring the tech current

Old runtimes and stale dependencies are a separate phase, and it runs after the gates
([ADR-007](../decision-records/ADR-007-modernize-is-plan-then-refactor.md)). The specs and
decisions the gates produced are what make a migration safe.

The rule: **understand, record the decision, then refactor.** Audit the stack, decide the
target, write the ADR or BDR before any code moves, then go in small, reversible, counted
steps. Each non-trivial move - a breaking major bump, a framework swap, a pattern change - gets
a record that names the capability specs it touches. The plan ends with how the repo stays
current. Never bump first and chase the breakages.

This is not `update-to-latest`. That moves the standard's version. This moves your own
technology.

## Driving the agent

Adoption is whole-repo judgment work, the hardest kind of agent task.

- **Use the strongest model you have** for the assessment, the decisions and the specs.
- **No strong model? Iterate.** The walk resumes from `self-verify`, and what is done stays
  done. The drift number falling is your progress bar.
- **Fan out the narrow work.** First-draft specs and drift scans can go to sub-agents, one
  per area. Map a large repo first, then read it per area.

## Without a checkout

The align skill is a convenience. A copy of the tree is enough:

1. Write `.standards-version` with the manifest's version:
   `jq -r .version standard.manifest.json > .standards-version`.
2. Fill in `AGENTS.md`, `docs/PRODUCT.md`, `docs/roles.md` and the backlog. `self-verify`
   warns on placeholders that survive.
3. Write your first spec from `specs/capability-spec.template.md` and bind it in
   `specs/capability-map.json`.
4. Run `node scripts/self-verify.mjs` until drift is 0.
