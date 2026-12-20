# A stack's site, as small as it can be and still be one

`tools/docsite.mjs` is this repository's and every registered stack builds with it, from the
stack's own page map. An assumption that holds only here is therefore invisible here: it
surfaces when the site deploys, in a repository that cannot fix it. This tree is the stack
side of that, built and checked by `tools/stack-site-test.mjs`.

It carries only what makes a stack's site differ from this one's: a `site.config.json` served
under a prefix, a page map of two pages that are not ours, a landing that takes the shared
header, and a `specs/` tree nobody listed in the map. The spec is written by the test into
its copy rather than kept here, because a `spec.md` in this tree would be read as one of this
repository's own specs. It is not a copy of any real stack and should not be kept in step
with one - add to it only when a defect needs it to reproduce.
