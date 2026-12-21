The checks. Every promise the standard makes about your repository is tested by a script in
this folder, and the Node ones run on built-ins alone - there is nothing to install.

> **Example.** A reviewer asks "does this repo actually follow the standard?". You run
> `node scripts/self-verify.mjs`. It prints every check it made and one number, drift. Zero
> means every required entry is met; anything above zero comes with the list of what is
> missing.

## What it is for

Turning "we keep our specs and decisions up to date" from a promise into something a machine
checks. Each script guards one way the source of truth could quietly stop being true: code
that moved without its spec, a fact restated wrongly, a backlog row in two places.

Every check prints what failed and where. CI runs the same scripts through
`.github/workflows/spec-guard.yml`, so the answer is the same on your laptop and on the pull
request.

## What is inside

## What it is not for

Your product's own tooling. Build and release scripts live wherever your stack puts them.

It also does not judge quality. Drift 0 says the files, headings and checks are in place. It
cannot say whether a decision record records a real decision - that stays with review.

## Decisions behind it

- The manifest is the contract and the scripts only read it -
  [ADR-005](../decision-records/ADR-005-align-engine-is-a-manifest.md).
- The checks depend on nothing but Node and the shell -
  [ADR-070](../decision-records/ADR-070-core-guards-stay-self-contained-tools-come-through-a-stack.md).
- A repository conforms at drift 0 -
  [ADR-073](../decision-records/ADR-073-conformance-is-drift-zero-the-percentage-summarises.md).
