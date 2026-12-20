# Drafting the spec's content

<!-- Vendored from github/spec-kit v0.13.2 (MIT - scripts/spec/LICENSE). PATCHED(repository-standards) hunks are marked inline. -->

Sibling file of `spec-specify`. Load it at step 5, before the first section is filled.

## For AI generation

When creating this spec from a user prompt:

1. **Ask first, then guess** <!-- PATCHED(repository-standards) -->: `[spec.unknowns]` is what
   you do with a gap; context, industry standards and common patterns are what you do with the
   ones handed back to you
2. **Document assumptions**: record each reasonable default under `## Clarifications`, as
   `- Q: <what was unspecified> -> A: <the default taken> (assumed)` - an undocumented default
   is the drift a later reader mistakes for a decision. Never under `## Open questions`: the
   clarify gate reads that section and passes only on "None known.", because it answers one
   question - is anything still outstanding. A default worth confirming is a
   `[NEEDS CLARIFICATION: ...]` marker instead <!-- PATCHED(repository-standards) -->
3. **Think like a tester**: Every vague requirement should fail the "testable and unambiguous" checklist item
<!-- PATCHED(repository-standards): the marker cap and priority order stood here word for word
     from step 5.3, and the areas worth a marker restated its tests. One copy, in the flow. -->

**Examples of reasonable defaults** (don't ask about these):

- Data retention: Industry-standard practices for the domain
- Performance targets: Standard web/mobile app expectations unless specified
- Error handling: User-friendly messages with appropriate fallbacks
<!-- PATCHED(repository-standards): the authentication method was on this list upstream. It is
     a foundation fork that must be decided and recorded (R7) - "retro-fitting authz is a
     security minefield" - so a default nobody chose is exactly the failure this stops. Now a
     question. -->
- Integration patterns: Use project-appropriate patterns (REST/GraphQL for web services, function calls for libraries, CLI args for tools, etc.)

## Success metric, and where measurable targets go

<!-- PATCHED(repository-standards): the template has no "Success Criteria" section. It has a
     `Success metric` front-matter field (the product KPI) and an Acceptance criteria section
     (Given/When/Then). Upstream's rule that a measurable target is "too technical" would
     strip exactly the numbers a buildable spec exists to carry. -->

**`Success metric`** is a front-matter field, not a section: the one KPI from the product's
KPI tree this capability moves. A capability that moves none needs a stated why, not an
invented metric.

**Measurable targets belong in Requirements** and are verified in **Acceptance criteria**.
They are allowed - required, where the number is load-bearing - to be technical:

- "The endpoint responds within 200 ms at p95" is a requirement, and an acceptance criterion
  can assert it. It is not "too technical"; it is the kind of thing a spec is for.
- "Users see results instantly" is not a requirement. Nothing can pass or fail it.

What to keep out is the *implementation*: which cache, which framework, which library. The
threshold stays, the vendor goes. "Cache hit rate above 80%" names a design choice, so it
belongs in the plan or an ADR; "a repeated lookup within the same request MUST NOT re-query"
is the invariant that survives whichever cache is chosen.
