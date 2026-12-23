---
name: spec-clarify
description: Use right after a spec is drafted, or whenever one still has open questions in it - "let's clarify this spec", "answer the open questions before we plan it". Asks in short rounds of up to four related questions, each leading with a recommended answer you can accept by saying yes, and writes every answer into the spec - including a deliberate "decide that later", which is an answer and gets recorded as one. Planning and building refuse to start until this reaches zero open questions.
---

<!-- Vendored from github/spec-kit v0.13.2 (MIT - scripts/spec/LICENSE). PATCHED(repository-standards) hunks are marked inline; CHERRY-PICKED hunks name the upstream commit they came from. -->
<!-- PATCHED(repository-standards): em and en dashes normalised to ASCII hyphens throughout.
     standard/docs/conventions.md forbids them, and this file ships into every adopting repo,
     so the vendored punctuation would have carried a rule break into each one. Prose only -
     no instruction, path or example changed. Enforced by tools/prose-check.mjs. -->
<!-- PATCHED(repository-standards): ADR-033 - records outrank the dossier and the user; the
     dossier was documented as the sole pre-user answer source, so a question a decision had
     already settled was asked anyway, and whatever the user said that day won -->
**Records first, then discovery, then the user.** Before the dossier and before any question, read `docs/decision-records/`'s index and open in full only the records whose subject overlaps this spec - and where `decision-records-check` is not running to prove the index lists everything on disk, list the directory too. An **Accepted** record in scope has already answered: write its answer into the spec citing it (`per ADR-0NN`), and do not ask. `Proposed` / `Rejected` / `Superseded` bind nothing - follow the supersession link to the record that is current.

<!-- PATCHED(repository-standards): ADR-024 - the dossier answers before the user does -->
**Discovery second.** Before asking the user anything, check `docs/discovery/` for the topic's dossier. **If there is one, read [`dossier.md`](dossier.md) now** - it says which entries may answer, what must not be re-asked, and what to write back to the dossier. No dossier: skip it. The marker family is wider than questions: `NEEDS DECISION` / `NEEDS INPUT` / `NEEDS ASSET` markers are not clarify questions - report them as the outstanding gap list (what is missing, who brings it) and leave them open until the decision/input/asset lands.

## User Input

```text
$ARGUMENTS
```

You **MUST** consider the user input before proceeding (if not empty).

## Outline

Goal: Detect and reduce ambiguity or missing decision points in the active feature specification and record the clarifications directly in the spec file.

<!-- PATCHED(repository-standards): upstream lets the user wave the gate off for a spike. R12
     makes passing it a MUST and the entry file says never take a spec past it, so the escape
     hatch contradicted both - and the gate is enforced by script, so waving it off here only
     produced a later, more confusing refusal. -->
Note: this workflow runs and completes BEFORE `/spec-plan`. There is no skip: the gate is
what earns `Status: ready-to-develop`, and `/spec-plan` and `/spec-tasks` refuse a spec that
has not passed it. If the user asks to skip ahead, show what is still open instead - an
exploratory spike is a legitimate reason to *defer* an answer, and a recorded deferral is an
answer. It is not a reason to leave the question unwritten.

Execution steps:

1. Run `scripts/spec/check-prerequisites.sh --json --paths-only` from repo root **once** (combined `--json --paths-only` mode / `-Json -PathsOnly`). Parse minimal JSON payload fields:
   - `FEATURE_DIR`
   - `FEATURE_SPEC`
   - (Optionally capture `IMPL_PLAN`, `TASKS` for future chained flows.)
   - If JSON parsing fails, abort and instruct user to re-run `/spec-specify` or verify feature branch environment.
   - For single quotes in args like "I'm Groot", use escape syntax: e.g 'I'\''m Groot' (or double-quote if possible: "I'm Groot").

2. **IF EXISTS**: Load `specs/constitution.md` for project principles and governance constraints.

3. Load the current spec file. Perform a structured ambiguity & coverage scan using this taxonomy. For each category, mark status: Clear / Partial / Missing. Produce an internal coverage map used for prioritization (do not output raw map unless no questions will be asked).

   Functional Scope & Behavior:
   - Core user goals & success criteria
   - Explicit out-of-scope declarations
   - User roles / modes differentiation (Serves names a role from `docs/roles.md`)
   - Job stories: missing, or a scenario whose `(AC: ...)` names no existing criterion

   Domain & Data Model:
   - Entities, attributes, relationships
   - Identity & uniqueness rules
   - Lifecycle/state transitions
   - Data volume / scale assumptions

   Interaction & UX Flow:
   - Critical user journeys / sequences
   - Error/empty/loading states
   - Accessibility or localization notes

   Non-Functional Quality Attributes:
   - Performance (latency, throughput targets)
   - Scalability (horizontal/vertical, limits)
   - Reliability & availability (uptime, recovery expectations)
   - Observability (logging, metrics, tracing signals)
   - Security & privacy (authN/Z, data protection, threat assumptions)
   - Compliance / regulatory constraints (if any)

   Integration & External Dependencies:
   - External services/APIs and failure modes
   - Data import/export formats
   - Protocol/versioning assumptions

   Edge Cases & Failure Handling:
   - Negative scenarios
   - Rate limiting / throttling
   - Conflict resolution (e.g., concurrent edits)

   Constraints & Tradeoffs:
   - Technical constraints (language, storage, hosting)
   - Explicit tradeoffs or rejected alternatives

   Terminology & Consistency:
   - Canonical glossary terms
   - Avoided synonyms / deprecated terms

   Completion Signals:
   - Acceptance criteria testability
   - Measurable Definition of Done style indicators

   Misc / Placeholders:
   - TODO markers / unresolved decisions
   - Ambiguous adjectives ("robust", "intuitive") lacking quantification

   For each category with Partial or Missing status, add a candidate question opportunity unless:
   - Clarification would not materially change implementation or validation strategy
   - The item is only about implementation method, tech-stack comparison or task breakdown
     <!-- CHERRY-PICKED(github/spec-kit v1.5.1) -->

4. Build a prioritized queue. **There is no question limit** - the loop is bounded by *coverage*,
   not by a count.
    - **What must be asked:** anything whose absence means the capability cannot be built or
      verified from the spec alone. At the `buildable` tier that means every field name, type,
      enum value, endpoint, error code, ordering rule, boundary and invariant the spec asserts
      but does not pin down. Paraphrase is not a contract.
    - **What must not be asked:** anything that changes no contract and no test - stylistic
      preference, plan-level execution detail, or something a sensible default already covers.
      A question the user cannot tell the point of costs more than it buys.
    - Rank by (Impact x Uncertainty). Prefer the question whose answer unblocks a whole section
      over three that each polish one line.
    - Exclude anything already answered in the spec, in `## Clarifications`, in an Accepted
      decision record, or in the discovery dossier.

5. Ask, in rounds, and **stop on coverage rather than on a number**:
    <!-- PATCHED(repository-standards): upstream renders its questions into the chat as markdown -
         a bolded question, a lettered option table, "reply with the option letter". That is a
         question-shaped paragraph: it does not block, the answer arrives as free text, and
         nothing downstream can tell it happened - the guard looks for a tool call and so does
         the replay layer. Measured on the shipped tree this skill made zero AskUserQuestion
         calls while the standard advertised guided spec writing as its flagship flow. -->
    - **Ask every question with `AskUserQuestion`**, never as chat markdown or a reply by letter.
      Only an agent without that tool asks in text. [`questions.md`](questions.md) carries that,
      the call sites this skill owns, their point ids and the shape every call takes - read it
      here, in the loop, not as an appendix.
    - **Batch by contract - up to four questions in one call.** A field's name, type and
      nullability get asked together; unrelated questions go in separate calls. Six calls about
      one table is not thoroughness, it is a worse interface.
    - Keep a round to roughly **five calls**, then **check in**: say how many open items remain
      and what they block, and ask - as a call, like everything else - whether to keep going,
      park the rest as markers, or park a named subset. Parking is safe *because* it writes
      markers, and the gate then refuses to plan. Say that in the option's description.
    - **Stop when** every section the declared tier requires either carries a real contract or
      carries a typed marker; or the user says stop. Never stop merely because a number was hit.
    <!-- CHERRY-PICKED(github/spec-kit 39f2ac3, after v0.13.2): ask a real question, not a label -->
    - The `question` field holds a **full interrogative, answerable as written** - never a topic
      label, a heading or a requirement id. "Retention policy" and "FR-023" are subjects; an id
      may trail the question, not replace it.
    - **The recommended option goes first and is the only one labelled**, and where the axis is
      consent rather than correctness, nothing is recommended.
    - **An answer off the list is the answer.** Somebody typing their own has told you the
      question was framed on the wrong axis: record what they said, not the option it is nearest
      to, say how you resolved it, and fix the question.
    - **Do not impose a word limit on a contract.** Upstream caps every short answer at five
      words; that is fine for "which auth model?" and useless for "what does the payload look
      like?". Ask for the shape the section needs - a field list, an enum, a rule.
    - After each answer:
       <!-- PATCHED(repository-standards): R12 - a recorded deferral is an answer. Writing a
            marker for it as well made the gate refuse the spec the rule says passes. -->
       - **A deferral is an answer.** "Decide that later", "leave it to the architect" - record it
         under `## Clarifications` with who decides and when, and write **no** marker: the gate
         passes it. Say in the section it affects what building may assume until then.
       - **Something the build cannot start without is not a deferral.** A design nobody has
         drawn, credentials nobody has issued, a decision the contract depends on - that is a
         typed marker with its owner, and it holds the gate until it lands.
       - If the answer is ambiguous, ask once for disambiguation - it is the same question, not a
         new one.
       <!-- PATCHED(repository-standards): ADR-033 -->
       - **An answer that contradicts an Accepted record is a supersession, not a clarification.**
         Do not write it into the spec. Say which record it collides with and route to
         `/adr-write` or `/bdr-write`; the spec follows the record, never the other way round (R6).
       - Record it, then integrate it (step 6) before moving on.
    - Never reveal queued questions in advance.
    - If nothing is unclear at the start, say so plainly and stop.

<!-- PATCHED(repository-standards): the hole the cap opened, closed. -->
5b. **Everything unresolved becomes a marker in the spec, before this skill returns.** Not a
    bullet in a completion report - a `[NEEDS CLARIFICATION: ...]`, `[NEEDS DECISION: ...]`,
    `[NEEDS INPUT: ...]` or `[NEEDS ASSET: ...]` written into the section it belongs to, naming
    what is missing and who brings it. **Write the four forms and the `## Clarifications`
    heading in ASCII exactly as shown, whatever language the spec is in** - they are syntax the
    gate greps for, and a translated marker is invisible to it (a spec whose markers were
    translated passed the gate with four items still open). The question inside the marker is
    prose: write that in the spec's language. This is what makes stopping early safe: the gate counts
    those markers, so a spec that was only half settled cannot reach plan or tasks. A question
    that was never asked and never marked is indistinguishable from a question that was answered,
    and that is the failure this step exists to prevent.

6. Integration after EACH accepted answer (incremental update approach):
    - Maintain in-memory representation of the spec (loaded once at start) plus the raw file contents.
    - For the first integrated answer in this session:
       <!-- PATCHED(repository-standards): "just after the highest-level contextual/overview
            section" is a judgement, and the template's 16 headings offer several plausible
            answers, so two independent runs placed the section in different spots - churn in
            a file whose section order the specify step separately requires be preserved. The
            template now carries a CLARIFY-ANCHOR comment and this names the position. -->
       - Ensure a `## Clarifications` section exists. If it is missing, create it at the anchor the template marks (`CLARIFY-ANCHOR` in `specs/capability-spec.template.md`): immediately after `## Purpose`, before `## Scope`. The position is fixed rather than chosen, so a second session - possibly run by a different agent - lands in the same place.
       - Under it, create (if not present) a `### Session YYYY-MM-DD` subheading for today. **Never add a second `## Clarifications` heading**: the gate reads the first one and stops, so everything under a duplicate is invisible to it, and the structure guard refuses the spec.
    - Append a bullet line immediately after acceptance: `- Q: <question> → A: <final answer>`.
    - Then immediately apply the clarification to the most appropriate section(s):
       <!-- PATCHED(repository-standards): routed to the sections capability-spec.template.md
            actually has. Upstream targets Functional Requirements / User Stories / Data Model /
            Success Criteria > Measurable Outcomes - none of which exist here, so answers landed
            in sections the agent had to invent. -->
       - Functional ambiguity → update or add a bullet under `## Requirements` in the right `### <Area>`.
       - Who may do this / actor distinction → `## Trust boundaries` (who can call it, with what proof); if it changes who the capability is for, correct the `Serves` field instead of adding a roster.
       - Data shape, fields, enums, constraints → `## Data contracts`, quoting real identifiers; add the matching row to `## Interface contracts` where it crosses the boundary.
       - Non-functional constraint → a testable bullet under `## Requirements`, plus the acceptance criterion that verifies it. Convert the vague adjective into a number.
       - Edge case / negative flow → `## Edge cases`, and the error row in the `## Interface contracts` table if it surfaces to a caller.
       - Rule, ordering, rounding, concurrency → `## Algorithms & rules` as numbered steps.
       - Something that must always hold → `## Invariants`, with an acceptance criterion covering it.
       - Terminology conflict → normalize the term across the spec and record it in `## Core concepts`; retain the original only if necessary by adding `(formerly referred to as "X")` once.
    - If the clarification invalidates an earlier ambiguous statement, replace that statement instead of duplicating; leave no obsolete contradictory text.
    - Save the spec file AFTER each integration to minimize risk of context loss (atomic overwrite).
    - Preserve formatting: do not reorder unrelated sections; keep heading hierarchy intact.
    - Keep each inserted clarification minimal and testable (avoid narrative drift).

7. Validation (performed after EACH write plus final pass):
   - Clarifications session contains exactly one bullet per accepted answer (no duplicates).
   - Every open item is either answered in `## Clarifications` or present as a typed marker - nothing unresolved exists only in the conversation.
   - `## Open questions` exists and reads `None known.` The gate reads that section and passes only on that line, so live content there - prose, a statement, a table, or an item answered above and still listed below - keeps the spec out of ready-to-develop. Each open thing belongs in exactly one place: a typed marker in the section it affects.
   - Updated sections contain no lingering vague placeholders the new answer was meant to resolve.
   - No contradictory earlier statement remains (scan for now-invalid alternative choices removed).
   - Markdown structure valid; only allowed new headings: `## Clarifications`, `### Session YYYY-MM-DD`.
   - Terminology consistency: same canonical term used across all updated sections.

8. Write the updated spec back to `FEATURE_SPEC`.

   <!-- PATCHED(repository-standards): no skill ever wrote ready-to-develop. -->
   **Then set `Status` from the gate.** Run `bash scripts/spec/check-spec-clarified.sh
   <FEATURE_SPEC>`. If it exits 0 and the status is `in-refinement`, set it to
   `ready-to-develop`. If it exits non-zero, set `in-refinement`, unless the spec is `retired`. Leave
   `in-development`, `live` and `retired` as they are when the gate passes, and never set
   `ready-to-develop` from your own reading of the spec.

9. **Re-validate Spec Quality Checklist** (if it exists):
   - Check if `FEATURE_DIR/checklists/requirements.md` exists.
   - If it does NOT exist, skip this step silently.
   - If it exists, read [`checklist.md`](checklist.md) now and run it: it toggles only the
     checkboxes whose state changed, and computes the lists and pass counts the Completion
     Report needs.

Behavior rules:

- If no meaningful ambiguities found (or all potential questions would be low-impact), respond: "No critical ambiguities detected worth formal clarification." and suggest proceeding.
- If spec file missing, instruct user to run `/spec-specify` first (do not create a new spec here).
- There is no cap on questions. There is a cap on *unrecorded* ones: zero.
- Avoid speculative tech stack questions unless the absence blocks functional clarity.
- Respect user early termination signals ("stop", "done", "proceed").
- If no questions asked due to full coverage, output a compact coverage summary (all categories Clear) then suggest advancing.
- If the user stops the loop early, write the remaining items as typed markers, say how many were written, and say plainly that plan and tasks will refuse the spec until they are resolved.

Context for prioritization: $ARGUMENTS

## Completion Report

Read [`completion.md`](completion.md) when the loop is finished and you are reporting back.

## Questions

[`questions.md`](questions.md) carries the shape every call takes and the three declared calls this
skill must make. Step 5 reads it as the loop runs, not here at the end.

## Done When

- [ ] Spec ambiguities identified and clarifications integrated into spec file
- [ ] Spec quality checklist re-validated against updated spec (if `FEATURE_DIR/checklists/requirements.md` exists)
- [ ] The gate was run, and `Status` says what it returned
- [ ] Completion reported to user with questions answered, sections touched, checklist status, and coverage summary

**Next:** gate passed -> `/spec-plan`. Gate refused -> report the markers and who owes each one, and stop.
