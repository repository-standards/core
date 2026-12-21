# Taxonomy - where each kind of knowledge lands

One source of truth only works if everything has one home. This is the map for "I have
something to write down - where does it go?"

## Just say what you have

You do not need to read the map. Say what you have and the agent files it:

```
> we decided to stop supporting IE11
> guests should see the cancellation fee before confirming
> never call the payment API from the scheduler
```

Three sentences, three homes: a decision record, a spec, a convention. If the agent picks
the wrong home, say so. Moving it is one line.

Sometimes it is two things at once. "We decided guests see the fee" is a decision and a
behaviour. Both land: the record holds why, the spec holds what the product does.

## The map

| You have | It is | Home |
|---|---|---|
| a choice among alternatives that someone could reopen | a decision | `docs/decision-records/` - ADR for technical, BDR for business |
| the settled way we do a recurring thing | a rule or convention | `specs/README.md`, `docs/conventions.md`, `docs/PRINCIPLES.md` |
| what the system does now | behaviour | `specs/<capability>/spec.md` |
| a bug or a to-do mentioned in passing | a backlog item | one row in `docs/backlog.md`, filed by `add-to-backlog`. If you are fixing it right now, it is just the change |
| how the system is built | structure | `docs/ARCHITECTURE.md` |
| what the product is and where it is going | vision | `docs/PRODUCT.md` |
| who uses the product, and with what permissions | roles | `docs/roles.md` ([why roles, not personas](roles-not-personas.md)) |
| something that may never ship | an idea | `docs/ideas/<slug>.md` - no record and no spec until approved |
| a meeting extract, a mail, a finding whose source matters | a discovery entry | `docs/discovery/<topic>/` - never normative, the spec always wins ([discovery](discovery.md)) |
| what we tell the market | positioning | `docs/positioning.md` - every surface quotes it, never rewords it |
| a product event the code emits | a tracking-plan entry | `docs/analytics.md` - listed before it ships, in the same pull request as the code |
| what a study taught us | a research insight | `docs/research/<study>.md` - anonymized, and it names what it changes |
| how a role travels one key flow end to end | a journey | `docs/journeys/<flow>.md` - one role, stages mapped to capabilities |
| how to run, diagnose or undo a service in production | a runbook | `docs/runbooks/<service>.md` |
| what an incident taught us | a postmortem | `docs/runbooks/postmortems/<date>-<slug>.md` - blameless, and every action becomes a backlog item |
| how much we test, and where each tier runs | a decision | the testing-strategy entry in the [decision checklist](checklist.md) |
| when we roll back a deploy | a decision | the release-strategy entry in the [decision checklist](checklist.md) - decided before the first deploy |
| research or analysis that fed a decision | a working doc | `docs/` - archive it once the decision is made |
| the story behind something | narrative | a blog or a working doc, not a record |
| a call in force that you would still like a better answer to | an open question | a record with `Status: Proposed` |

## Decision or rule?

A big decision produces both. The ADR holds why, and what was rejected, so nobody argues it
again. The rule says what to do now. "Specs by capability" is
[ADR-002](../decision-records/ADR-002-specs-by-capability.md) and a rule in `specs/README.md`.

The test for an ADR is not "was there an alternative". It is "will someone argue this
again?"

- The alternative was clearly wrong: write a rule, with one line of why.
- It is a real trade-off, or it already came back once: write an ADR too.

**ADR or BDR.** An ADR is a technical decision, read broadly: framework, library, tooling,
infrastructure, data model, structure. A BDR is a product or business decision. Finer
scope goes in the record's `Tags`. The full policy is in
[`decision-records/`](../tree/docs-decision-records.md).

Keep it in proportion. Do not reach for an ADR when a rule or one line in a doc fits.

## Ideas come before decisions

Some things worth writing down may never ship. An idea gets one file under
[`docs/ideas/`](../tree/docs-ideas.md), with its rough technical and business shape, and it
is worth keeping even as a maybe.

- **No ADR, BDR or spec for an idea nobody approved.** A record says a choice was made.
- **Status moves it along:** `idea -> exploring -> approved | parked | dropped`. Once
  approved it enters the normal [loop](ways-of-working.md) and the idea file links to what
  it became. Parked and dropped ideas stay, as a cheap memory of why not.
- **An idea is not a dossier.** Once a topic is being pursued and collecting meetings and
  mails, it is [discovery](discovery.md) and gets `docs/discovery/<topic>/`.

## Testing has no page of its own

It lands in four places you already have:

- **How much, and where each tier runs** - a decision, recorded once.
- **What must be true** - the acceptance criteria in the capability spec.
- **The mechanics** - runner, layout, fixtures, coverage: the stack layer.
- **How to run them** - one line under Commands in `AGENTS.md`.


## Edit in place

Everything on the map is living. A spec, `docs/ARCHITECTURE.md`, `docs/PRODUCT.md`, the
roles and the rules change by editing the same file. The current version is the truth and
git is the history. No `-v2` files, no "amendment" sections.

Two exceptions:

- **If the old state matters to a future reader, keep one line** on what changed and why.
- **Decision records are not rewritten.** A record that no longer holds is superseded by a
  new one, with the status changed and a link.


## Every folder has a README

Each directory carries a `README.md` that answers three things, in this order:

1. **What lives here** - one or two sentences.
2. **Contents** - one line per file or subfolder.
3. **Why this shape, and how to use it** - what belongs here and what goes elsewhere.

A change that adds, removes or repurposes a file updates the folder's README in the same
pull request. `README.md` describes a folder. `catalog.md` is reserved for a curated list
of items of one kind, like the [decision checklist](checklist.md).
