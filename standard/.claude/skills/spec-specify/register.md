# Register the capability in `specs/capability-map.json`

<!-- PATCHED(repository-standards): R11 - a spec with no map entry has no coupling -->
Sibling file of `spec-specify`. Load it at step 2, when the directory is new.

- Add a key for the capability with the globs its code will occupy, e.g.
  `"payments": ["packages/payments/**", "apps/*/src/**/payment/**"]`. Propose them from
  the repo's actual layout (read `specs/capability-map.example.json` for the shape) and
  say what you added, so the user can correct a wrong guess now rather than after the
  guard fires.
- This is the step that owns it: minting the directory is the moment the map goes stale,
  and `spec-guard --audit` fails a capability spec with no entry (R11) - which lands as a
  failed pull request on whoever opens one next. Where the code has no home yet, add the
  key with the globs it is going to have; a glob matching nothing is reported by the
  audit, which is the correct, visible state for a capability nobody has built yet.
- `/spec-reconcile` reconciles the map against the code that actually landed before the
  pull request. Both writers exist on purpose: this one keeps a new capability from being
  unmapped by construction, that one catches a refactor moving code out from under a glob.
