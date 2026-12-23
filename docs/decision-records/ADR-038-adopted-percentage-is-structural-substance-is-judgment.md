# ADR-038: The adopted percentage measures structure; substance stays the judgment tier

| | |
| --- | --- |
| **Status** | Accepted (2026-08-06) |
| **Date** | 2026-08-06 |
| **Author** | Łukasz Bodurka |
| **Tags** | verification, metrics, honesty |

## Context

A `fill-from-repo` entry is written by the adopter, so `self-verify` has nothing to compare it
with and scores it on presence. On a sparse repo, six files containing `# Title` and `TODO.`
moved the reading from 21% adopted (5/24) to 37% (11/30), with drift unchanged at 19.

A placeholder warning existed, but it only saw leftover template tokens, and it walked a
hardcoded list of eight files that did not include `CONTRIBUTING.md`.

## Options considered

- **A - required sections per entry.** Rejected: the adopter adds the heading and writes `TODO`
  under it, and the number goes green on less information. It would also turn these entries into
  drift for every repo already adopted.
- **B - a minimum word count.** Rejected: a two-sentence `SECURITY.md` with an address and a
  response time is complete. A threshold teaches padding.
- **C - say what the number is, warn only on the unambiguous, leave the rest to review**
  (chosen).

## Decision

1. **The adopted percentage measures structure, and the verdict line says so.** It counts
   entries present, not substance written.
2. **The warning detects "visibly nothing written", never "not enough written".** That means a
   file with only headings, or one whose whole body is a marker such as `TODO` or `TBD`. It is a
   warning, never drift.
3. **The file list comes from the manifest**, not from the script.

Whether the written content is any good is judged at review. What the number does not say is in
[the self-verify guide](../method/self-verify.md).

## Consequences

- Padding a repo with empty files now produces a named warning per file.
- No existing adopter's drift number changes.
- One real but empty sentence still clears the warning. That is accepted.
- The percentage still rises when files are added, including the standard's own copies. This
  record does not resolve that.
- Revised in 1.0.18: the clarifier prints on every verdict, because an adopter read a clean
  `93% adopted (74/80)` as a grade of their repository.

## Confirmation

`tools/self-verify-fill-test.mjs` holds both directions: a `TODO` stub and a heading-only file
warn, and a short but real `SECURITY.md` and `CONTRIBUTING.md` do not.

## Revisit when

A `fill-from-repo` entry gains a property that can be checked and is not a proxy for prose
quality, such as a `SECURITY.md` contact that can be tested for reachability. That entry then
belongs in drift, and this record should be narrowed.

## Related

- [The self-verify guide](../method/self-verify.md) - the limits of the number.
