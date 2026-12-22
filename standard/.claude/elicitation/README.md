# Elicitation

The places this standard must ask a person instead of deciding for them, and the shape
every one of those questions takes.

`points.json` is the declaration. Three things read it, and each catches what the one
before it lets through:

| Layer | What it proves | When it fires |
|---|---|---|
| `elicitation-points-check` | every declared point has a call site somewhere in a skill | every pull request, against a baseline that may only shrink |
| `elicitation-check` | the answers in a finished run were really given, and the quotes were really said | against a session transcript, after the fact |
| `.claude/hooks/elicitation-guard.mjs` | the artifact is not written until its question was answered | at the moment of the write, and it is not the agent's decision |

Only the third is unskippable, and only the third is useless on its own: it knows a
question happened, not whether the answer was honoured.

## Why this is a mechanism and not advice

The rule existed as prose first and did not hold. `onboard.md` said to mark inferred work
unconfirmed and put the interview in the backlog; a full adoption ran without doing it,
wrote five personas, appended a section to thirty-three records their owner had written,
seeded a twenty-item backlog with owners, moved the repository's own `docs/ADR` and
`docs/BDR` under the standard's directory name across seventy-eight files, and quoted the
owner declaring a full migration in a sentence the session transcript shows he never typed.
One question was asked in the whole run, about duplicated hooks, because the duplication
was the only thing mechanically visible.

A skill that says "ask" has no way to ask. `AskUserQuestion` blocks once it is called - the
gap was never in the blocking, it was in reaching the call.

## The shape

Every question offers the same three answers, in this order:

| Answer | Means | Records |
|---|---|---|
| **answer** | the person decides now | `human` |
| **suggest** | the agent proposes, the person checks later | `provisional` + a backlog row naming the point, and the artifact opens with the `[NEEDS REVIEW]` marker (below) |
| **stub** | placeholder, do not guess | `absent`, and the artifact opens with the same marker naming what belongs there (below) |

`suggest` is not a way around the question. It counts as human presence: it is
attributable, timestamped, and produces an artifact that says what it is. The failure this
prevents is not "the agent proposed something" - it is "the agent proposed something and
the record reads as though a person agreed".

A run with nobody watching takes the third answer. It cannot ask - so it writes the stub,
declares the point `absent` in the artifact's provenance, and leaves the gap visible; the
run then reads as unfinished, which is what it is. `inferred` is narrower than it sounds
and most points refuse it outright: concluding a preference from a repository is guessing
with a better name, and guessing dressed as a finding is the failure that produced all of
this. A handful of points refuse the stub too - who the repo is for, what the owner meant
by the adoption - and an unattended run simply stops there rather than inventing an answer.

Which is the point. Not asking is allowed; **not asking and shipping an answer anyway** is
not.

**The options are never the whole answer space, and a run has to be built for that.** The
question tool always lets a person type their own, and in the first live run somebody did:
asked to pick `core` or `scale`, they wrote *several people, no sprints, tasks taken off a
backlog* - a shape neither option named. An answer off the list is the most informative one
a run gets, because it is the person saying the question was framed on the wrong axis. Take
it as the answer, record what they actually said rather than the option it is nearest to,
and fix the question.

## The marker

The row above records that a question was answered `suggest` or `stub`; it does not say
which artifacts that answer wrote, or whether anyone has since confirmed them. A
`suggest` under one question can draft twelve retroactive decision records, and the
provenance table gets one row while the reader who opens record eleven six months later
sees nothing - it reads `Status: Accepted`, exactly like a decision somebody made
(standard ADR-057, revised by standard ADR-058: one marker, not two).

So the artifact carries its own state. Every file written under `suggest` or `stub` opens
with one marker, directly under the title:

```
> [NEEDS REVIEW] drafted by the adoption run on 2026-09-03 from the route table and
> `roles.js`. Backlog: PERSONAS-1.
```

```
> [NEEDS REVIEW] nothing written here yet; should hold the datastore decision and why.
> Backlog: ADR-013-1.
```

What follows the marker is always the same two things: what it was drafted from (or, for
a stub, what belongs in the file once someone writes it) and the backlog row that tracks
it. Who acts on it is not named in the line - the record's own kind already says that (an
ADR reads as technical, a BDR and `docs/roles.md` as product), and naming it a second
time in every marker would duplicate what the artifact already is. A drafted decision
record stays `Proposed`, never `Accepted` - "recorded retroactively" says where the
content came from, not whether a person decided it.

The marker leaves with the review and with nothing else - no `verified-by` field, no date
to maintain. `git log` on the file says who removed it and when; a commit that strips the
marker while changing nothing else in the file is not a review, it is a chore someone
cleared. `self-verify` counts every marker still in the tree and reports it next to the
adoption percentage, without moving that percentage (standard ADR-038: the percentage is
structural, this count is what still waits on a person); `elicitation-provenance`
requires the backlog row every marker names to actually exist.

## Which answer leads

The first option is the recommended one, **and it is the one the question labels as
recommended** - order and label are the same claim, and where the tool renders a label, no
other option may carry it. That is not pedantry about presentation: the run that produced this
rule asked every question correctly and put the label on the answer that kept the repository as
it was, which is what the person then chose.

It is **always the answer that converges on the standard** - its layout, its shape, the whole of it rather than the parts that cost least -
and, where that is not the axis, the answer a person gives now rather than defers.

This is declared per point as `recommended` in `points.json`, and
`elicitation-points-check` fails when the skill offers something else first. It is written
down because leaving it to judgement produced the opposite: measured on a live adoption,
four of five recommendations pointed at the least convergent answer available, including
*keep your own layout and map the standard onto it* - an adoption recommending against
adopting. Every one of those runs had asked properly. Asking the right question and then
nudging toward the cautious answer is a slower version of the same failure, because most
people take the recommendation.

**A point asked down more than one path declares all of them.** `skill` and `file` both take a
list, and `elicitation-points-check` requires a call site in each and the same recommended
answer in each. This is not tidiness: the same question reaches a greenfield repository and a
brownfield one down different pages, and one specification question is put by the skill that
writes Requirements, by the one that clarifies them, by the one that changes them and by the one
that reconciles them. A point wired in one of the four is a refusal with no instructions in the
other three - and the field run found exactly this shape, recommending *your conventions win* on
a path whose question no file had declared.

**It binds every question, not only the twenty-four declared here.** In the same run the agent
invented a question the point list does not contain - where tracked work lives - and
recommended keeping the repository's parallel tracker beside `backlog.md`. A question this
file has not anticipated is exactly where the rule has to hold on its own.

Keeping the repository's own way must stay on the list. A standard imposed without consent
gets reverted, and the point of asking is that the answer is real. It is never the default,
and `null` is reserved for a question with no such axis: consent is asked, never
recommended.

## The language it is asked in

The question is put in the language the person is writing in, from their first message. This
is not one of the points and never becomes one: a question asking which language to ask in has
already answered itself wrongly. What is a point is `[adopt.language]` - the language the
*artifacts* are written in, which is the owner's decision and has sat as an unasked slot in
`AGENTS.md` since the beginning, filled by whatever the agent happened to be writing in.

It also bounds what the static check can prove. `elicitation-points-check` compares the skill's
written option order against the declared `recommended`; it cannot compare what was *spoken*,
because by then the options are in Polish, or Spanish, and match no string held here. The
written order is the only place the rule is mechanically checkable, which is why it is a
declaration rather than a matter of judgement in the moment.

## Carrying the id

Every `AskUserQuestion` call names the points it asks in `metadata.source`, space-separated -
a field the person answering never sees, so the header reads as prose: **Layout**, not
`[adopt.layout]`. The bracketed `[id]` in the header is still read: every transcript before
1.0.4 carries it, and so does an adopted repository on an older skill. Without the id the
replay layer can only count questions, and count is exactly the metric that let eighteen
missing questions look like a working product.

## What the guard actually refuses

A `Write` or `Edit` to a path some point gates is refused unless one of three things is true:
that point's question was already answered in this session; the content being written declares the
point `absent` (`adopt.personas: absent`, in frontmatter or as a JSON key - either spelling is
read); or the point is repository-scoped and the committed ledger already records an answer to
it, as above.

A `Bash` command that writes to a gated path is held to the same three conditions: a redirect,
`tee`, `cp`, `mv`, in-place `sed`, a nested shell, an inline script's write call. The hook reads
the command and does not run it, so a script file, a loop variable, a glob, `xargs`, a patch or
a whole directory copied over a gated one still passes unseen, and review carries those. A copy
to a scratch directory outside any repository is left alone.

A `Bash` command that moves a path **git already tracks** is refused the same way, under
`adopt.layout`. Renaming is not forbidden - reshaping what a repository already has into the
standard's layout is a legitimate and often useful thing to do, and the question offers it as
the first answer. What is forbidden is doing it without asking, which is how seventy-eight
files changed name and fifty-three links broke in a single unattended run. A file the
adoption itself created is untracked, and moving it is nobody's business but the run's.

Answered, not asked. A card that was rejected, dismissed or sent back with a question left
blank opens nothing, because the person said nothing.

It fails closed. No transcript to check against means refused, because a guard that waves
work through when it has no evidence is the defect it was built to catch, wearing the
uniform of the fix.

**It cannot bootstrap itself.** A `PreToolUse` hook binds when the session starts, so a
session that began in a repository without this wiring has no guard, whatever gets copied in
later. That is why an adoption lands the hook, `points.json`, the `PreToolUse` matcher and
the ledger before it writes anything else, and then stops so the session can restart. None of
those four is gated by any point, so the ordering costs nothing - and skipping it costs the
whole layer on the one run it was built for.

**And an adoption happens in two repositories, not one.** `align-to-standards` is driven from
a checkout of the standard and writes into the target, so the session doing the adopting
belongs to the driving checkout - and landing the four files over in the target does nothing
for it. That checkout wires the guard itself, and the guard recognises which side it is on
from the tree's own shape - a driving checkout carries the shipped tree under `standard/`,
where an adopter has it unpacked at the root. On that side it judges only the writes that leave
the checkout - the adoption's own - and leaves the driving repository's tree to its own
process. Judging both, it cannot be wired at all: the standard's own repository carries the
same gated paths any adopter does and ships a ledger that is `pending` by design, so every
ordinary write in it would be refused, and a guard nobody can work under gets unwired. Read
from the tree rather than from a setting on purpose: a setting would be an exemption any
repository could switch on for itself, and there is no such thing here. The ledger any of this
is checked against is the one in the repository the write lands in, never the driving
checkout's.

Seventeen of the twenty-four points are enforced here - sixteen by the path they gate,
`adopt.layout` by the rename. The other seven are not writes to a path this file can name in
advance: `adopt.continue` is a phase boundary and `adopt.commit-plan` a commit, neither of
which is a file at all; `adopt.delegate` hands other points over rather than gating anything;
`adopt.guards` gates whatever guard configuration the target repository already keeps;
`adopt.tracking` gates a `package.json` the adoption may touch for other reasons;
`green.conventions` gates the layout before there is one; and `spec.unknowns` gates a
decision inside a spec the run is writing anyway. The static check and human review carry
those seven, and the guard says so rather than implying coverage it
does not have.

## Asked once, or asked every time

Every point declares a `scope`, and it decides what satisfies the hook after the adoption is
over.

A **repository**-scoped question is asked once, because the answer belongs to the repository:
who the product is for, how its decision records are kept, which profile it runs at, where
tracked work lives. Once the ledger carries an answered row for it **and that row is
committed**, later sessions write the artifact without asking again. Committed rather than
merely written, because reading the file on disk would let a run add the row and the artifact
in one breath - the same laundering the transcript check exists to close. The row has to name
who answered and a real date; whether that person did is an attestation a reviewer reads, not
something the hook can prove.

A **work**-scoped question is asked every time, because the answer belongs to the piece of work
in front of you: the scope of this specification, the materials behind this digest, the
participants in this run. No committed row stands in for it. What somebody said about last
month's specification is not the boundary of this one.

Getting this wrong breaks the layer in either direction, and only one of the two failures is
loud. Treat everything as work-scoped and an ordinary `adr-write` months after adoption is
refused until it re-asks an adoption question - which ends with the guard removed, not with the
question asked. Treat everything as repository-scoped and one answer at adoption time licenses
every write for the life of the repository, which is the guard passing while proving nothing.

## Provenance

| State | Meaning |
|---|---|
| `human` | answered by a person, checkable against the session transcript |
| `provisional` | agent-authored under an explicit `suggest`, awaiting verification |
| `inferred` | concluded from the repository and said so - never valid where the answer is a preference rather than a fact |
| `absent` | deliberately empty under `stub` |
| `unverified` | claimed human, no transcript to check against - counted separately, never folded into "validated" |
