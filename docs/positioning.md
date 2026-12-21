# Positioning & messaging - the one source every surface quotes

> Dogfooded messaging discipline. The rule: the landing, the README, a deck, a pitch - they **quote**
> these lines, they never re-phrase them. If a surface needs different words, this file
> changes first (that change is a BDR-grade call). One source; the market hears one
> voice.

## The one-liner

> Everything your project knows, kept in step with the code: specs, decisions and knowledge
> live in the repository, and when one of them changes, the framework makes the rest follow.

## Positioning statement

For **teams and solo builders who build with AI coding agents**, who need what the project
knows - documentation, specs, decisions - to stay true instead of drifting away from the
code, **Repository Standards** is a **framework that keeps all of it in the repository,
next to the code, and current together with it**. It combines spec-driven development,
harness rules for AI coding agents and decision records into one coupled whole: when the
code, a spec, a decision or a piece of project knowledge changes, the rest has to be
brought in line, and the framework enforces that.

Work management, discovery and a guided path for existing repositories come with it.

Spec-driven tools (Spec Kit, Kiro, Tessl, BMAD) take you from a spec to code and then stop
watching. Docs-as-code tools, decision-record tools and repository linters each keep one
piece true. Repository Standards keeps spec, decisions, knowledge, work and code as **one
coupled whole that has to move together**.

The brownfield walk is one of the strongest reasons to use this and it is **not** what
makes it different - the field does brownfield now. What differs is what happens after the
walk: the pieces stay coupled.

## Why it exists

Every project knows more than its code says: what the product should do, why it was built
this way, who decided, what is still open. That knowledge starts out true and then the code
moves. Nobody chose to let it rot; nothing required it to keep up.

Teams survived that because the drift accrued at human speed. Agents do not work at human
speed. An agent writes in a minute what takes an afternoon to review, and it builds on
whatever the repository tells it: a stale spec, or a decision nobody wrote down.

The answer is not more documentation. It is coupling: keep the spec, the decision, the
project knowledge and the code in one place, and make a change to any one of them
incomplete until the others agree with it.

## The five messaging pillars

1. **The pieces are coupled.** Code, specs, decisions and project knowledge live together,
   and a change to any one of them is incomplete until the rest is brought in line. The
   framework requires that and enforces it. This is the promise everything else serves.
   (Proof: same-PR coupling, the reconcile step, `self-verify`, drift as a number.)
2. **Spec-driven, and the loop closes.** Specify, clarify, impact, update, plan, tasks,
   implement, reconcile. Specs are organised by capability and stay the truth after the
   merge, instead of being the scaffolding a change was built from and then left behind.
   (Proof: the spec loop skills, the clarify gate, living capability specs.)
3. **The why survives.** Every technical and business decision is recorded where the code
   is, so the next person - or the next agent - inherits the reasoning instead of
   re-litigating it. A year on, the records are what stops a settled argument restarting.
   (Proof: ADRs and BDRs in-repo, `adr-write` / `bdr-write`, the altitude ladder that says
   which wins.)
4. **Built for agents to run.** One `AGENTS.md` as the single entry point, skills that fire
   on the situation rather than on a remembered command, and hooks that stop an agent from
   writing what nobody was asked about. The repository is the context, and it is one the
   agent can trust. (Proof: the shipped skills, the hooks, the Agent Skills format.)
5. **Every role, one place - and it walks you there.** Product owners, analysts,
   architects, developers, QA and the agents write into one repository, in plain language.
   The work itself lives there too: backlog, sprints, a measured timeline, discovery,
   ideas. A new repository scaffolds and starts; an existing one is assessed and aligned in
   prioritised waves. (Proof: the behavioral spec tier, the plain-language switch, the
   backlog and sprint skills, the re-entrant align loop.)

## Target scenarios (who hears which pillar first)

- **Adopting lead** (architect, many repos) - pillar 1: coupling that is enforced, and
  drift as a number across a fleet.
- **Product owner** - pillar 5: they write behaviour in their own words, in the same
  repository, without learning a tool; then pillar 2, the loop that walks them from story
  to ready-to-develop without code.
- **Owner** - pillar 1 phrased as assurance: public and checkable, verifiable quality
  they can point at.
- **Developer** - pillar 2: contracts instead of archaeology; then pillar 4, an agent that
  builds against the spec instead of guessing.
- **Anyone who has watched a decision get re-argued** - pillar 3, and it needs no role on the roster:
  every engineer has lost that afternoon.

## Usage rule

A surface (landing, README, docs site, deck, post) may **shorten** a pillar, never
**reword** it. New claims start here, not on the surface. The landing and README are
checked against this file at every messaging pass.
