# FAQ - the questions every adopter asks

Short answers first, with a link to the long version.

## Getting started

**Which model should drive the adoption?**
The strongest you have, at the highest thinking setting. It needs fewer passes and makes
fewer mistakes where judgment matters. Details: [adoption](method/adoption.md).

**I only have a weaker model. Can it do this?**
Yes. The process can be re-run and loses nothing: what is done stays done, and each pass
starts from what `self-verify` measures. A weaker model needs more passes and more of your
attention. The falling drift number is your progress bar.

**My repo is years old and messy. Is it too late?**
No. An existing repository is assessed first, then aligned in prioritised waves, as many
times as you need. It is not meant to happen in one pull request. Start:
[adoption](method/adoption.md).

## Is it for me

**Do I need Jira or a paid tracker?**
No. You can run without a tracker at all. Three ways to work:

- **In the repository only.** Backlog, sprints per team, who holds each item, what blocks
  what, and a timeline projected from measured throughput - all in markdown, all checked.
  See [backlog, sprints, timeline](method/tracking-work.md).
- **With a tracker, bridged.** GitHub Issues by default; Jira and Linear plug in as
  adapters. The repository holds what is to be done, the tracker holds the execution
  history. See [tracker sync](method/tracker-sync.md).
- **Both**, which is common: the repository for what is true, the tracker for what
  management already reads.

The repository does not give you per-person throughput, burndown charts, time tracking or
the history of who held an item before. If you need those, use a tracker.

**I'm a solo developer. Isn't this enterprise ceremony?**
Adopt the **core profile**: specs, records, backlog and `self-verify`, without contribution
mechanics, UX research or work sprints. Be clear about the size of that discount:
it is 9 manifest entries, not a different standard, and CI is required at every profile.
You move to the scale profile when work is handed off, when someone outside the conversation
contributes or reads status, or when you release to people who are not you - not at a
headcount. See [adoption - profiles](method/adoption.md).

**What if I disagree with one of the standard's picks?**
Deviate on purpose. Record your own decision that supersedes it and note the exception in
the manifest, so an update never silently overwrites it. The default is a paved road, not a
cage ([ADR-004](decision-records/ADR-004-standard-decisions-by-reference.md)).

## How it compares

**How is this different from Spec Kit, OpenSpec, BMAD or Backstage?**
Spec Kit, OpenSpec and BMAD are large, well-maintained spec-driven frameworks. If a spec
workflow is all you want, they are the answer.

The difference is what happens after the merge. They take you from a spec to code and then
stop watching. This keeps spec, decisions, knowledge, work and code as one coupled whole:
change one and the rest has to follow, and checks enforce it.

The spec flow here began as Spec Kit (MIT, provenance kept) and is now the standard's own
engine ([ADR-015](decision-records/ADR-015-spec-engine-extracted.md)).

**Is working on existing repos unique to this?**
No. OpenSpec says it is built for brownfield too. What differs is where the walk ends: here
the decisions behind the code are recorded, the capabilities are specced, the rest is
queued in the backlog, and the distance left is a number. Then it stays that way.

**What about ProductSpec?**
The closest neighbour. [ProductSpec](https://github.com/gokulrajaram/ProductSpec)
standardises the intent document and validates it against a schema. This keeps intent,
decisions and code coupled in the repository, with prose specs held true by checks.

If you want a portable, machine-checkable format for intent that travels between tools,
ProductSpec is the more direct answer. If your repository has no recorded decisions and no
way to tell how far it has drifted, that is this one. You can use both.

## Proof

**How do I know it worked?**
Run `node scripts/self-verify.mjs`. Compliance is a number, asserted in CI. When the
standard moves, `update-to-latest` applies the delta and `self-verify` proves it again. To
hear when it moves, pin the `@repositorystandards/core` npm package - it is the only update
channel. See [quick start](quick-start.md).

**What does drift 0 actually certify?**
Structure, not judgment. Every required file and heading is present, the recorded state
matches the manifest, and the shipped checks pass. It does not say your specs are good or
that every decision worth recording was recorded. Drift 0 is the floor, not the ceiling.
The line is drawn in [self-verify](method/self-verify.md).

**Who is using this?**
No named public adopter you can inspect yet. It runs on the author's own private
repositories and has at least one external adopter, and there is a
[written-up brownfield adoption](case-studies/brownfield-adoption.md) driven by this project's
own agent on public repositories. What you can check today is the machinery: every check is
dependency-free, runs in CI on every pull request, and runs in a clone before you decide
anything.
