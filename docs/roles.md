# Roles - who repository-standards is built for

This is the project's own roster. Every spec, skill and doc here names which of these roles
it serves. An adopting repo writes its own, from
[`standard/docs/roles.md`](../standard/docs/roles.md).

A role is an actor with permissions, not a character. No names, no biographies. Each one
says what the role may do, what it distrusts, and what it needs to see before it acts. A
mode is listed only where the standard has to behave differently for the same role.

## The roster

| Role | Primary? | Permissions | One-line |
|---|---|---|---|
| `Adopting lead` | yes | runs adoption and updates in the repos they own; decides the profile, exceptions and waves | tech lead, architect or consultant who brings repos onto the standard |
| `Product owner` | no | owns behaviour and priorities in specs; answers or defers the questions; never touches code | decides what the product should do, in their own words |
| `Developer` | no | changes code and specs together; runs the guards; cannot waive a guard's verdict | builds from specs; hates re-arguing settled decisions |
| `Coding agent` | no | reads the whole repo; writes within what the guards and the required questions allow; no memory between sessions | the AI that runs the loop; a consumer, not a customer |
| `Owner` | no | reads outcomes (self-verify, dashboard, version); funds teams; does not read code or records | buys assurance: a public, checkable standard |

## `Adopting lead` (primary)

- **Permissions.** Runs `align-to-standards` and `update-to-latest` in repos they own. Picks
  the profile, records exceptions with reasons, orders the waves. Cannot make a guard pass
  by configuration.
- **Distrust & friction.** A big-bang alignment that stalls half-done. A standard written
  as prose, which drifts until an audit finds it. Tooling that assumes a clean new repo.
- **Jobs.** "When I inherit a messy repo, I want to point an agent at a reference and have
  it walk the repo there, so quality does not depend on my memory."
- **Success signals.** A repo untouched for months passes `self-verify` after one
  `update-to-latest` run. A new client repo reaches drift 0 in planned waves.
- **Anti-goals.** IDE lock-in, a SaaS dependency, a ceremony layer.
- **Modes.**
  - **`greenfield`** - a new repo with nothing to preserve. The roster, the product frame
    and the first specs come before any code.
  - **`brownfield`** - an existing repo with history. Measure first, reconstruct from the
    code as candidates marked `[NEEDS REVIEW]`, and never overwrite a convention without
    asking.

## `Product owner`

- **Permissions.** Owns behaviour and priority in specs and the backlog. Answers or defers
  every open question. Does not write code, YAML or git commands.
- **Distrust & friction.** A spec that goes to build half-baked and comes back as review
  ping-pong. Jargon. A deferral that gets quietly dropped. Any tool that expects a command
  they have never heard of.
- **Jobs.** "When I describe a feature, I want to be asked exactly the questions that make
  it buildable, and be allowed to defer the technical ones, so refinement happens once."
- **Success signals.** No spec reaches a developer with an open question. Every question is
  answered or deferred without leaving the conversation.
- **Anti-goals.** Writing YAML, choosing libraries, learning git internals.

## `Developer`

- **Permissions.** Changes code and its spec in the same pull request. Runs every guard
  locally. Proposes ADRs. Cannot waive a guard's verdict or mark a spec ready by typing it.
- **Distrust & friction.** A spec nobody could rebuild the system from. Scaffolding left
  behind by a shipped feature. Worst of all, docs that lie about the current system.
- **Jobs.** "When I pick up a ready spec, I want every contract written out, so the agent
  and I can build and verify without archaeology."
- **Success signals.** A capability rebuilt from its spec alone passes its tests. The
  coupling guard blocks a drifting pull request before review does.
- **Anti-goals.** Process for its own sake. Being the human linter.

## `Owner`

- **Permissions.** Reads outcomes: the self-verify number, the recorded standard version,
  the dashboard. Funds and staffs the teams. Does not read specs, records or diffs.
- **Distrust & friction.** Lock-in to one contractor's private conventions. "Trust me, it's
  clean" as a quality signal. Finding out the docs lied at a handover or an audit. Paying
  for enterprise process in a five-person company.
- **Jobs.** "When I fund a team, I want their repos held to a standard I can check, so I do
  not have to verify work I cannot read."
- **Success signals.** Any repo answers "are you compliant, and to which version?" with a
  number. A handover or an audit starts from the repo.
- **Anti-goals.** Reading specs or records. Choosing technologies. A dashboard that needs
  git to understand.

The Owner is not a project manager. A PM runs delivery from inside, and is the
`Product owner` here.

## `Coding agent`

- **Permissions.** Reads the whole repo. Writes where the guards allow, and asks where an
  answer has to come from a person. Has no memory between sessions: the repo is its
  context.
- **Distrust & friction.** Cannot tell a stale doc from a true one. Fails on any rule that
  lives only in someone's head or personal config
  ([ADR-012](decision-records/ADR-012-in-repo-instructions-are-the-source-of-truth.md)).
- **Jobs.** "When I enter a repo, I want one entry point and honest indexes, so I load the
  right context without crawling."
- **Success signals.** A fresh agent runs the loop correctly from nothing but the feature
  description.
- **Anti-goals.** Being trusted to remember anything that is not written down.
