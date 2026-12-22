# Specification quality validation

<!-- Vendored from github/spec-kit v0.13.2 (MIT - scripts/spec/LICENSE). PATCHED(repository-standards) hunks are marked inline. -->

Sibling file of `spec-specify`. Load it at step 7, when `SPEC_FILE` has been written, not before.

After writing the initial spec, validate it against quality criteria:

a. **Create Spec Quality Checklist**: Generate a checklist file at `SPECIFY_FEATURE_DIRECTORY/checklists/requirements.md` using the checklist template structure with these validation items:

   ```markdown
   # Specification Quality Checklist: [FEATURE NAME]

   **Purpose**: Validate specification completeness and quality before proceeding to planning
   **Created**: [DATE]
   **Feature**: [Link to spec.md]

   <!-- PATCHED(repository-standards): upstream gates on "no implementation details",
        the opposite of a buildable spec (R9: verbatim contracts). The
        checklist now gates on the tier the spec declares. -->
   ## Content Quality

   - [ ] Spec tier is declared, and the spec meets it: buildable means an agent could
         rebuild and verify this capability from the spec alone; behavioral says why not
   - [ ] Contracts quote real identifiers verbatim, never paraphrase (buildable tier)
   - [ ] Serves names a role from `docs/roles.md`; job-story scenarios cite `(AC: ...)`
   - [ ] Nothing here contradicts an Accepted decision record, and what a record
         settles is written as settled, citing it
   - [ ] Success metric names the KPI this capability moves, or says why "n/a"
   - [ ] All applicable template sections completed, section order preserved

   ## Requirement Completeness

   - [ ] No `[NEEDS ...]` markers of any type remain unrecorded - a deferral is an
         answer written down, never a dropped question
   - [ ] Requirements are testable and unambiguous
   - [ ] Every Invariant is covered by at least one acceptance criterion
   - [ ] Acceptance criteria cover the happy path, every error path, every edge case
         and every state transition
   - [ ] Edge cases are identified
   - [ ] Scope and Out of scope are bounded, and Out of scope names the owning capability
   - [ ] Open questions says "None known." - anything unresolved is a typed marker in its own section

   ## Feature Readiness

   - [ ] Every requirement traces to an acceptance criterion
   - [ ] Cross-capability interactions name and link the other spec
   - [ ] Trust boundaries filled where the capability touches money, auth or personal data

   ## Notes

   - Items marked incomplete require spec updates before `/spec-clarify` or `/spec-plan`
   ```

b. **Run Validation Check**: Review the spec against each checklist item:
   - For each item, determine if it passes or fails
   - Document specific issues found (quote relevant spec sections)

c. **Handle Validation Results**:

   - **If all items pass**: Mark checklist complete and proceed to the Completion Report

   - **If items fail (excluding [NEEDS CLARIFICATION])**:
     1. List the failing items and specific issues
     2. Update the spec to address each issue
     3. Re-run validation until all items pass (max 3 iterations)
     4. If still failing after 3 iterations, document remaining issues in checklist notes and warn user

   <!-- PATCHED(repository-standards): a marker is handed off, not asked about here. Upstream asks
        up to three questions presented together; clarify asks in its own loop,
        each with a recommended answer. Running both meant the same gaps were raised twice
        under two protocols, and answers given here landed outside the `## Clarifications`
        section the gate actually reads. -->
   - **If `[NEEDS ...]` markers remain**: leave them exactly where they are and finish.
     Clarify runs next in the same session and owns the question protocol end to end -
     it is what writes answers into `## Clarifications`, and that section plus zero open
     markers is what earns `Status: ready-to-develop`. Do not ask about them here.

d. **Update Checklist**: After each validation iteration, update the checklist file with current pass/fail status
