# Three brownfield adoptions, before and after (pattern and antipattern)

**Situation.** The standard was run on 2026-08-06 against three existing public repositories
that nobody here wrote: a small API boilerplate, a mid-size server product on a technology
with no registered stack, and a nineteen-year-old analytics platform. Each went from its
first drift number to drift 0.

## Read this first

- **We ran these ourselves.** This project's own agent did the work, on local branches.
- **Nothing was contributed upstream.** No maintainer of these repositories asked for the
  work or reviewed it. None of this is an adopter's decision or endorsement.
- **Nobody was interviewed.** Intake questions that need a person (who wins a tie between two
  personas, how much to take on, whether the workflows may land) were answered by inference
  from the repository. All three records state `questions_asked: 0`.
- **Drift 0 is not "done".** On the largest repository drift reached 0 while 12 of 14
  capabilities had no spec and 36 backlog items remained. Drift counts manifest entries, and
  the manifest does not grow with the repository.

Repositories are described by kind, as [this folder's rule](README.md) asks. The run records
cited below do name them, because their numbers have to be reproducible.

## The three at a glance

| | Small boilerplate | Mid-size server | Large platform |
|---|---|---|---|
| Technology | Node/Express | Go, no registered stack | PHP, no registered stack |
| Tracked files | 78 at the final audit | 639 | 13,591 |
| Drift before | 14 (18/32 checks met) | 12 (33/45) | 17 (10/27) |
| Drift after | 0 (46/46) | 0 (47/47) | 0 (57/58, 1 exception) |
| Capabilities specced | 3 of 3 mapped | 4, with 6 more queued | 2 of 14 mapped |
| Decision records | 3 ADRs | 8 ADRs, 1 BDR | 5 ADRs, 1 BDR left `Proposed` |
| Backlog items filed | 9 | 15 | 36 |

**The "before" row is not one yardstick.** The first two were measured with the guard scripts
already copied in, the third with only the manifest and version pin. With the guards added,
the large platform also read 14, the same as the boilerplate. The number of checks grows
during a run because some cannot be made until the file they inspect exists.

Sources: the three records below, plus
[`targets.json`](../validation/ai-prompting/targets.json) for the backlog counts of the
first two.

## Small: an API boilerplate

Record: [`2026-08-06-b-field1.json`](../validation/ai-prompting/runs/2026-08-06-b-field1.json)

**Before.** Drift 14: 10 missing files and 4 missing sections. The code was organised by
technical role (controllers, services, models), so its folders did not say what it does.

**Written.** Specs for authentication, user management and transactional email, each spanning
four or five directories, and three retroactive ADRs. Every one of the 14 gaps was closed by
writing the missing artifact; no exception was needed.

**Surprised.** The check for code that belongs to no capability was off, and the audit passed
anyway. Turning it on for the source tree reported 39 unclaimed files. The final audit
accounted for all 78.

**Failed later.** A follow-up round found that the adopted CI workflow read its Node version
from a file the adoption never wrote, so the job would stop before any guard ran. Drift 0 had
not shown it
([`2026-08-07-b-field.json`](../validation/human-prompting/runs/2026-08-07-b-field.json)).

## Mid-size: a server product with no registered stack

Record: [`2026-08-06-r-field2.json`](../validation/ai-prompting/runs/2026-08-06-r-field2.json)

**Before.** Drift 12: no specs, decision records, personas, backlog or changelog, and four
required sections missing. The registry lists one technology and this was not it.

**Written.** Four capability specs, eight ADRs, one BDR, and a 210-line stack decisions
document, which is what the method asks for when no stack is registered. The rules and specs
were unaffected by the missing stack. The guards still brought a Node runtime into the CI of
a Go project.

**Surprised.** The repository's own agent instructions forbid an agent to open a pull request
or an issue. The intake named the contribution guide and a dedicated policy file as places to
look, but not that file. The run complied, and the intake was corrected.

**Failed.**

- Deleting the 210-line stack document still gave drift 0. Nothing required it, so a
  repository that did that work looks the same as one that skipped it.
- Six known capabilities were queued without specs. The map had no way to say "queued", so
  their code was declared as belonging to no capability, which is not true.

Three guard or template defects found here were fixed in the same round. One was a file with
a non-ASCII name that no pattern could ever match.

## Large: a nineteen-year-old analytics platform

Record: [`2026-08-06-s-field3.json`](../validation/ai-prompting/runs/2026-08-06-s-field3.json)

**Before.** Drift 17, on 31,287 commits and 98 plugin directories. Copying in files the
standard ships moved the adoption percentage from 37% to 82% before anything about this
repository had been written.

**Written.** A map of 14 capabilities derived from behaviour rather than from the plugin
folders, two specs, five retroactive ADRs, one BDR and a 36-item backlog: 14 specs, 9
decisions, 7 drift reconciliations and 6 guards. The BDR stayed `Proposed` because the code
could not settle which user wins a tie.

**After.** Drift 0 in a single sitting. On the same tree the spec audit reported 12 problems,
one per capability without a spec, and the unclaimed-code check was off.

**Failed.** Of 16 recorded observations, 11 are failures. The most serious:

- The repository ignores its own `docs/` folder. The adoption wrote 14 files there, the
  verifier reported them present, and the 51-file commit contained none of them.
- The product owns a database, and the schema rule was wholly unmet. The guard skipped,
  because the directory it looks for did not exist.
- The shipped CI workflow includes a blocking audit. Landed unchanged, it would have failed
  every unrelated pull request until the twelfth missing spec was written.

**Held.** Every guard finished in under 250 ms on 13,591 files.

## Did it repeat?

Nine more repositories were adopted on 2026-08-07 in the same way: our agent, local branches,
nothing pushed. All nine reached drift 0, from starting points between 15 and 21. Three of
them recorded the same gap, ending at drift 0 with 13, 11 and 12 capabilities unspecced.
Records: [JavaScript and TypeScript](../validation/ai-prompting/runs/2026-08-07-a-adopt-js.json),
[Python](../validation/ai-prompting/runs/2026-08-07-b-adopt-py.json),
[older codebases](../validation/ai-prompting/runs/2026-08-07-c-adopt-old.json).

## What this shows, and what it does not

**The pattern.** Specs, decisions and a backlog can be reconstructed from code nobody here
wrote, and what is missing comes out as a counted list.

**The antipattern.** Reading drift 0 as the finish line. Read it next to the spec audit and
the backlog count.

**What the standard changed.** A required file that git ignores and does not track now counts
as drift
([`2026-08-06-w-tracked.json`](../validation/ai-prompting/runs/2026-08-06-w-tracked.json)).

**Not shown.** The three main records give no elapsed time and no model cost. They do not show
whether a maintainer would accept the result, or whether a repository stays aligned.
