The questions every pull request answers before review: what changed, why, which decisions
it touches, and how it was tested.

> **Example.** You open a pull request that swaps the payment provider. The template asks
> you to tick one line under "Decision-record impact". None of the boxes is honestly "None",
> so you write the record and link it - the choice is on file before the merge, not
> reconstructed months later.

## What it is for

Catching the decision that was made but never written down. A change that forces a choice
usually makes it silently; the template asks at the one moment the answer is still fresh.
It asks about both streams - technical records and business ones - and reminds the author
that an accepted record is superseded by a new one, never contradicted quietly.

The other sections are short: What, Why, Test plan, and a four-line checklist (local checks,
self-review, no secrets, rebased onto `main`).

## What it is not for

- A description of the diff. The diff describes itself.
- A long ceremony. Delete sections that do not apply; a list ticked wholesale protects
  nothing.

## Decisions behind it

- It lands as `merge`, not `copy`: your existing template keeps its own questions and gains
  these.
- It belongs to the `scale` profile. A solo repo gets the same value from the
  `pre-pr-review` skill.
