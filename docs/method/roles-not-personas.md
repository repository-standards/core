# Roles, modes and job stories - why not personas

Every spec, backlog row and idea has to say who it serves. A capability that serves nobody
is waste. This page shows what a repository writes to answer that question.

In short: say **who acts and what they may do** (a role), say **the situation that changes
what they need** (a mode, only when it matters), and say **the need in a form a test can
hold** (a job story). Then draw the few flows the product exists for (a journey).

```
> we don't have a roster - who is this product actually for?
```

`roles-write` interviews you for the real actors, or reconstructs candidates from the code
when nobody remembers, and writes `docs/roles.md`. It also migrates an old personas file.

## The four parts

| Part | What it is | Where it lives |
|---|---|---|
| **Role** | An actor who uses the product, with what they may and may not do. No name, no biography. | `docs/roles.md`, the `## The roster` table |
| **Mode** | A situation of one role that changes how the product must behave. Optional, at most 3 per role. | Under its role in `docs/roles.md` |
| **Job story** | `When <situation>, I want <motivation>, so I can <outcome>`, with a GIVEN/WHEN/THEN scenario naming the acceptance criterion that proves it. 1-3 per spec. | `## Job stories` in every capability spec |
| **Journey** | One key end-to-end flow for one role, stage by stage, each stage naming the specs that serve it. | `docs/journeys/` |

One thing is kept from the classic persona: what someone fears, what they distrust and what
they must see before they act. Decisions hinge on that, so it is a required field of each
role, and of each mode where the fear differs.

## One example, end to end

The roster of a booking product says `Guest` may search, book, pay for and cancel their own
bookings, and nothing in the back office. `Guest` has three modes. The booking spec says
``**Serves:** `Guest` (spontaneous weekend)`` and carries:

```markdown
## Job stories

- **JS-1.** When I find a place for tonight, I want to book it in one flow on my phone,
  so I can stop searching before it is gone.
  - GIVEN a place available tonight WHEN the guest books it from a phone THEN the booking
    is confirmed without leaving the flow. (AC: One-flow booking)
```

`One-flow booking` is a bold criterion name under the spec's `## Acceptance criteria`. The
test that proves the criterion proves the job. The journey "book a stay" for `Guest` names
the booking spec at its "core use" stage.

## When a mode is justified

Add a mode only if **some spec, rule or design would come out differently without it**.

- A **spontaneous weekend** needs places available now and one-flow booking on a phone. A
  **planned family stay** needs filters for beds and the cancellation window up front. A
  **gift** needs the payer and the guest to be different people. Each changes what the
  product does: three modes.
- A guest who "likes clean design" changes nothing the product does: not a mode.
- Two "modes" with different permissions are two roles.

More than three modes under one role usually means two are the same situation, or one is
really another role.

## Why not a persona

A persona is a fictional person: a name, an age, a photo, a life story. It helps a team
remember that users exist. As the thing a spec is checked against, it fails:

- **The biography changes no decision.** "Olga, 42, runs two flats" is the easiest part to
  write and the part no spec ever cites.
- **One person behaves several ways.** A persona averages the weekend, the family stay and
  the gift into one character who behaves like none of them.
- **The need sits away from the proof.** Nothing ties what the persona wants to the
  acceptance criteria that prove the capability delivers it.
- **AI-generated personas look researched.** They are useful as hypotheses, not as a
  replacement for asking real people
  ([NN/g, Synthetic Users, 2024](https://www.nngroup.com/articles/synthetic-users/)). A role
  or mode drafted that way stays marked `[NEEDS REVIEW]` until a person confirms it.

You can still keep a human face. A **portrait** - a name, a line of context, a real quote -
may be added to one mode, grounded in research. It is never what a spec serves: `**Serves:**`
names the role and, where it matters, the mode.

The model is chosen for fit, not because a study proved it beats personas. It borrows from
[job stories](https://www.intercom.com/blog/using-job-stories-design-features-ui-ux/),
[Spec Kit's testable user stories](https://github.com/github/spec-kit/blob/main/spec-driven.md)
and [NN/g on archetypes](https://www.nngroup.com/articles/personas-archetypes/). The
decision and the options it rejected are in
[ADR-064](../decision-records/ADR-064-roles-modes-and-job-stories-replace-personas.md).

## What the guard checks

`scripts/spec-structure.mjs` fails a capability spec when:

- `**Serves:**` names no role on the roster;
- `## Job stories` has no `**JS-n.**` story, or more than three;
- a story has no scenario, or a scenario names no criterion or one that does not exist.

A spec a change touches must carry the section. A spec nobody has touched since the rule
arrived only gets a warning, so adopting the rule never fails a repository for its history.
Two changes are let through without the section: one to a named sub-spec, because the
capability's `spec.md` carries the stories, and one that only renames the role in
`**Serves:**`.
A repository still on `docs/personas.md` keeps working, and the guard says how to move it.

## Terms

- **Primary role** - the role that wins a tie between roles, unless a BDR says otherwise.
- **Portrait** - an optional, research-grounded sketch of one mode. Never on the roster.
- **The roster** - the table under `## The roster` in `docs/roles.md`, the only list the
  guard checks `**Serves:**` against.
