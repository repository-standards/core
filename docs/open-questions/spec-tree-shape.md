# Specs: one flat level, or clusters as folders

**Decided, provisionally:** one flat level, `specs/<capability>/`, with the cluster as the
leading word of the name (`specs/operations-housekeeping/`). That is what the shipped scripts
read, and the readable-name rule in `standard/specs/README.md` (Naming) works inside it.

**Doubt:** an adopter heading for hundreds of capabilities asked whether the cluster should
be a folder instead - and not only one level of it. The tree would then explain where a spec
sits in the product, the way a path explains where a file sits:

```
specs/
  operations/
    housekeeping/
      spec.md                      <- housekeeping as a whole
      room-inspections/
        spec.md                    <- one part of it
        lost-and-found/
          spec.md                  <- a part of that part
    maintenance-repairs/
      spec.md
  booking/
    room-rates/
      spec.md
```

Nesting depth would be free: a folder may hold its own spec files **and** subfolders, so a
long path such as `operations/housekeeping/room-inspections/lost-and-found` reads as the
spec's position in the application. The flat form says the same thing in one word chain
(`operations-housekeeping-room-inspections-lost-and-found`) but gives no tree to browse, and
the parent-child relation is a naming convention nothing checks.

**A better answer would:** let a repo with 300 capabilities be browsed as a tree, without
breaking the "a large capability may split into named files" shape, and without making the
capability's identity depend on where someone happened to put a folder.

## Options weighed

- **A. Flat, cluster as the leading word (in force).** No script change. Sorting groups the
  clusters. Breaks down when one cluster alone has dozens of capabilities, and a sub-area is
  only a longer prefix.
- **B. Clusters as folders, one level** (`specs/<cluster>/<capability>/`). A cluster folder
  holds no spec of its own, only capability folders - that is what tells it apart from a
  split capability. Simple to check, but it forbids the shape the adopter asked for, a spec at
  `housekeeping/` with parts under it.
- **C. Any depth: every folder that holds a spec file is a capability, and its id is the
  whole path** (`operations/housekeeping/room-inspections`). A folder may hold spec files and
  child capabilities at the same time; a folder with no spec file is a pure grouping. The
  split-capability shape survives unchanged: several `.md` files in one folder are that
  capability's spec, subfolders are children.

## What C would cost

- `standard/scripts/spec-guard.mjs` reads `parts[1]` as the capability (around line 237);
  it would take the parent folder of each spec file, relative to `specs/`.
- `standard/scripts/spec-structure.mjs` (`isCapSpec`, `NOT_A_CAP_SPEC`, around line 124)
  anchors `checklists/` and `contracts/` at `specs/<capability>/`; at any depth those anchors
  have to stop being "the second segment", or a capability called `contracts` at depth two
  reads as scaffolding.
- `standard/scripts/self-verify.mjs` walks `specs` three levels deep (around line 1159).
- `capability-map.json` keys become paths (`"operations/housekeeping"`). Code claimed by a
  parent and by a child needs a rule: the deeper claim wins, or both specs move together.
- The spec engine templates (`plan-template.md`, `tasks-template.md`) say
  `specs/[feature-name]/`; the plan and tasks scaffolding would sit beside a spec at any depth.
- A repo already on A migrates by `git mv` (`operations-housekeeping` ->
  `operations/housekeeping`) plus the map keys - mechanical, which is why A ships first.

## Evidence wanted

One adopter repo past roughly 50 capabilities, run on A, saying where the flat list stopped
being browsable - or not. Without that, C is a guess about scale.
