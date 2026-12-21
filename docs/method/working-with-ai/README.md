# Working with AI - what actually holds up

These notes are about the agent run itself: what goes wrong when you drive a coding agent
day to day, whether the complaint is real, and what to do about it. Each practice is checked
against evidence, not vibes.

For how work travels between people and the agent, see
[how to use this project](../ways-of-working.md).

## Contents

Start from your complaint, not from the top. Each note opens with what people actually
report and ends with the rule we run.

| If you are saying | Read | The practice in one line |
|---|---|---|
| "it writes ten lines of comments for two lines of code" | [comments that earn their tokens](comments-that-earn-their-tokens.md) | let the agent write why, never what; carry context between runs in the plan, not in the code |
| "it forgot what I told it" | [context is the budget](context-is-the-budget.md) | context runs out long before the window is full; scope each run and reset between runs |
| "I feel faster but the sprint says otherwise" | [felt speed vs measured speed](felt-speed-vs-measured-speed.md) | the speedup you feel is not the speedup you get; measure outside the session |
| "it told me it was done and all tests passed" | [a check the agent can run](a-check-the-agent-can-run.md) | never end a run on "looks done", and never let the thing being graded own the grader |
| "it is faster for me to rewrite it than to work out which 5% is wrong" | [review is where the cost lands](review-is-where-the-cost-lands.md) | generation got cheap, review did not; make the change reviewable while generating it |
| your work is shifting from building to repairing AI-built code | [the cleanup comes later](the-cleanup-comes-later.md) | merge is not where the cost settles; code nobody owns is the expensive kind |
| "it is literally written in the rules file and it did it anyway" | [instructions that survive](instructions-that-survive.md) | a rule that must never break is a gate, not a paragraph; prose rules must be short |
| "it ran a destructive command after I told it not to" | [blast radius before autonomy](blast-radius-before-autonomy.md) | decide what the agent can destroy before you let it run alone |

[Sources](sources.md) is the bibliography every note cites: who published it, when, on what
sample, and how we checked.

## Why this shape, and how to use it

Every note makes the same five moves, so they stay short and comparable:

1. **The report** - what people complain about, in their words.
2. **Is it true** - the verdict, with the strongest evidence either way.
3. **What is actually happening** - the mechanism.
4. **What works, and what does not** - both lists.
5. **How we run it here** - where the practice lives in this standard, so it is not one
   more thing to remember.

Each note also says how sure we are, how fast the claim ages, and what would change it.

## How claims are sourced

A claim without a source does not go in. Notes cite by key, like `[Study: METR 2025]`, and
every key resolves in [sources.md](sources.md). The prefix tells you what kind of evidence
it is and what it can prove:

| Prefix | What it is | What it proves |
|---|---|---|
| **Study** | controlled or systematic research | what happens, under the study's conditions |
| **Data** | large-scale measurement of real repositories | what is happening at scale, as a correlation |
| **Survey** | self-report at scale | what developers perceive |
| **Vendor** | the tool maker's own documentation | what the tool intends |
| **Incident** | a public, consequential event | that a failure is real at least once |
| **Field** | practitioner testimony | what people hit in practice |

A few more rules:

- **A URL is not a citation.** Every entry carries authors or organization, title, date, a
  stable identifier where one exists, and the sample.
- **People are named only where the source carries a byline.** Pseudonymous community posts
  are cited by thread, never by handle.
- **The rule never depends on a number.** A figure going stale costs a note its precision,
  not its recommendation.
- **We say how we checked.** `primary` means read at the source. `secondary` means the
  figure comes from a summary and is not confirmed.

## How the notes age

Each note declares a `Decays:` class and a `What would change this` line.

| Decay | Kind of claim | Notes |
|---|---|---|
| **slow** | economics, organization, architecture | review, cleanup, blast radius, context |
| **medium** | vendor mechanics, rates that move per model generation | instructions, checks |
| **fast** | model behaviour and tool defaults | comments, felt speed |

To re-check a note, cheapest first:

1. **Follow its `What would change this` line.** It names the observation that would update
   or kill the claim.
2. **Walk its sources.** Does the link resolve? Is the figure still there?
3. **Check it against your own repositories.** Outside evidence says what is true in
   general. Only your diffs say what is true here.

A note that turns out wrong is corrected in place, with one line on what changed. A claim
we confirm on our own code becomes a [case study](../../case-studies/).

## What belongs here

- **Here** - a recurring, checkable claim about working with an agent that holds beyond one
  repo. A note ends in a practice.
- **[Case studies](../../case-studies/)** - an anonymized situation from a real repo that
  earned a rule in this standard.
- **[Decision records](../../decision-records/README.md)** - a choice this project made. If
  a note changes the standard, the change is the ADR and the note stays as the evidence.
- **Not here** - tool release notes, prompt collections, model comparisons, anything true
  only for one vendor's build this month.
