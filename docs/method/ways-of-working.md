# How to use this project

Repository Standards is one source of truth, guarded by AI. Everything your product knows
lives in the repository, next to the code. You talk to the agent in plain language, it
writes things down where the next person will find them, and checks refuse drift.

There are no commands to learn. You describe the situation and the agent picks the right
procedure.

## Why

Most of what a project knows is not in the code. What it should do sits in tickets. Why it
was built this way sits in a chat thread and in one person's head. The wiki was true the day
it was written.

Then the code moves and nothing makes the rest keep up. Nobody notices until an incident, an
audit or a handover. With agents it gets worse, faster: an agent builds on whatever the
repository tells it, stale or not.

So this project keeps the spec, the decision, the project knowledge and the code in one
place, and treats a change to one of them as unfinished until the others agree. Nobody
keeps a second board, wiki or tracker in sync by hand.

## The loop

Every piece of work goes round the same loop. Each step is something you say, and each one
leaves a file behind.

```figure
<svg viewBox="0 0 700 372" role="img" aria-label="The loop: say what you want, it asks back, nothing left open, it gets built, reconcile, merge, and round again">
  <circle class="loop-ring" cx="350" cy="180" r="130"/>
  <circle r="1.7" opacity="0.19" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-0.39s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-0.39s" repeatCount="indefinite"/>
  </circle>
  <circle r="2.8" opacity="0.38" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-0.26s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-0.26s" repeatCount="indefinite"/>
  </circle>
  <circle r="3.9" opacity="0.56" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-0.13s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-0.13s" repeatCount="indefinite"/>
  </circle>
  <circle r="6.0" opacity="1.00" fill="#ff7a2f">
    <animateMotion dur="9s" begin="0.00s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="0.00s" repeatCount="indefinite"/>
  </circle>
  <circle r="1.7" opacity="0.19" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-2.19s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-2.19s" repeatCount="indefinite"/>
  </circle>
  <circle r="2.8" opacity="0.38" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-2.06s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-2.06s" repeatCount="indefinite"/>
  </circle>
  <circle r="3.9" opacity="0.56" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-1.93s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-1.93s" repeatCount="indefinite"/>
  </circle>
  <circle r="6.0" opacity="1.00" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-1.80s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-1.80s" repeatCount="indefinite"/>
  </circle>
  <circle r="1.7" opacity="0.19" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-3.99s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-3.99s" repeatCount="indefinite"/>
  </circle>
  <circle r="2.8" opacity="0.38" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-3.86s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-3.86s" repeatCount="indefinite"/>
  </circle>
  <circle r="3.9" opacity="0.56" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-3.73s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-3.73s" repeatCount="indefinite"/>
  </circle>
  <circle r="6.0" opacity="1.00" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-3.60s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-3.60s" repeatCount="indefinite"/>
  </circle>
  <circle r="1.7" opacity="0.19" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-5.79s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-5.79s" repeatCount="indefinite"/>
  </circle>
  <circle r="2.8" opacity="0.38" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-5.66s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-5.66s" repeatCount="indefinite"/>
  </circle>
  <circle r="3.9" opacity="0.56" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-5.53s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-5.53s" repeatCount="indefinite"/>
  </circle>
  <circle r="6.0" opacity="1.00" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-5.40s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-5.40s" repeatCount="indefinite"/>
  </circle>
  <circle r="1.7" opacity="0.19" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-7.59s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-7.59s" repeatCount="indefinite"/>
  </circle>
  <circle r="2.8" opacity="0.38" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-7.46s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-7.46s" repeatCount="indefinite"/>
  </circle>
  <circle r="3.9" opacity="0.56" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-7.33s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-7.33s" repeatCount="indefinite"/>
  </circle>
  <circle r="6.0" opacity="1.00" fill="#ff7a2f">
    <animateMotion dur="9s" begin="-7.20s" repeatCount="indefinite" path="M 350 50 A 130 130 0 1 1 349.9 50"/>
    <animate attributeName="fill" values="#ff7a2f;#a884ff;#34d399;#ff7a2f" dur="9s" begin="-7.20s" repeatCount="indefinite"/>
  </circle>
  <g>
    <circle cx="350" cy="50" r="8.5" class="loop-node" stroke="#ff7a2f"/>
    <text class="loop-label" x="350" y="24" text-anchor="middle" fill="#ff7a2f">1. Say what you want</text>
    <text class="loop-sub" x="350" y="38" text-anchor="middle">plain language, no syntax</text>
  </g>
  <g>
    <circle cx="463" cy="115" r="8.5" class="loop-node" stroke="#ff7a2f"/>
    <text class="loop-label" x="479" y="111" text-anchor="start" fill="#ff7a2f">2. It asks back</text>
    <text class="loop-sub" x="479" y="125" text-anchor="start">only what you must decide</text>
  </g>
  <g>
    <circle cx="463" cy="245" r="8.5" class="loop-node" stroke="#a884ff"/>
    <text class="loop-label" x="479" y="241" text-anchor="start" fill="#a884ff">3. Nothing left open</text>
    <text class="loop-sub" x="479" y="255" text-anchor="start">a script decides, not a person</text>
  </g>
  <g>
    <circle cx="350" cy="310" r="8.5" class="loop-node" stroke="#a884ff"/>
    <text class="loop-label" x="350" y="340" text-anchor="middle" fill="#a884ff">4. It gets built</text>
    <text class="loop-sub" x="350" y="354" text-anchor="middle">plan, tasks, code, tests</text>
  </g>
  <g>
    <circle cx="237" cy="245" r="8.5" class="loop-node" stroke="#34d399"/>
    <text class="loop-label" x="221" y="241" text-anchor="end" fill="#34d399">5. Reconcile</text>
    <text class="loop-sub" x="221" y="255" text-anchor="end">spec = code = tests</text>
  </g>
  <g>
    <circle cx="237" cy="115" r="8.5" class="loop-node" stroke="#34d399"/>
    <text class="loop-label" x="221" y="111" text-anchor="end" fill="#34d399">6. Merge</text>
    <text class="loop-sub" x="221" y="125" text-anchor="end">or the guard says no</text>
  </g>
</svg>
```

| Step | You say | What it leaves behind |
|---|---|---|
| Idea | "what if we let hosts pre-approve repeat guests?" | a note in `docs/ideas/` - no spec, no promise |
| Spec | "guests should be able to change their booking dates" | `specs/<capability>/spec.md`, then questions for you, one at a time |
| Plan | "how would we build this?" | a `plan.md`, then a `tasks.md` in build order |
| Build | "go ahead" | code and tests, task by task, tests first |
| Reconcile | "I think that's done" | spec, code and tests that agree; plan and tasks deleted |
| Review | "is this ready?" | local checks run and the diff read cold, before you push |

Two things are worth knowing up front.

**The agent asks only what you must decide.** It drafts the rest from the code, the existing
specs and any meeting notes on the topic. "Decide that later" and "that is Maja's call" are
real answers. They are written into the spec with an owner, not lost.

**Planning waits until nothing is open.** A spec with an open question cannot be planned or
built. Ask what is in the way and you get names:

```
> what is blocking booking-changes?
```

Not everything needs the loop. A one-line fix just gets fixed, and the spec moves in the
same pull request if behaviour moved. A refactor that changes no behaviour needs no spec
edit at all.

## Who are you?

Everyone writes into the same repository. Pick the page that sounds like you.

| You are | You get | Try saying |
|---|---|---|
| **[Product Owner](product-work.md)** - you decide what it should do | behaviour written in your words, and every open question named | "we need guests to be able to move their booking dates" or "notes from today's pricing meeting: ..." |
| **[Developer](dev-work.md)** - you build it | a spec you can build from, and decisions that stay decided | "what breaks if we change the refund window?" or "we went with Postgres over Mongo" |
| **[Consultant](lead-work.md)** - you roll this out for a team or a client | a number per repository, and a plan in small waves | "score this repo against repositorystandards.com - count the work, do not do it" |
| **[Anyone](working-with-specs.md)** - you just need the right sentence | the line for the situation in front of you | "btw the export is broken - park it" or "show me the backlog" |

Curious what happens when you say nothing at all? See
[what the agent does by itself](agent-work.md).

## What keeps the truth true

Writing things down is the easy half. These three make sure they stay true.

**spec-guard.** A pull request that changes a capability's code without touching that
capability's spec is refused. Either the behaviour changed and the spec says so, or it did
not and you say that on purpose. It cannot be skipped quietly.

**self-verify.** It checks that the repository still has the shape of the standard it says
it follows, and reports the gap as one number: drift. It runs on every pull request, so
"we follow the standard" is something anyone can check, not something you take on trust.

**Hooks.** These stop the agent before a command runs. It cannot write to a remote
database, force-push a branch or change CI secrets. And it cannot write the files that hold
your decisions - the roles, the product frame, a spec's requirements - until it has
actually asked you the question.

## Where next

- [Quick start](../quick-start.md) - adopt a repository with one prompt.
- Your role page: [Product Owner](product-work.md), [Developer](dev-work.md),
  [Consultant](lead-work.md) or [Anyone](working-with-specs.md).
- [What each skill is for](../skill-map.md) - every phrase you can say, and what it starts.
- [Turning meetings into specs](discovery.md) - what to do with notes and mail threads.
- [Backlog, sprints, timeline](tracking-work.md) - where the work itself lives.
- [Proving it, and staying current](self-verify.md) - what the drift number does and does
  not claim.
