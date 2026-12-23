# Sprints and the timeline

The [backlog](tracking-work.md) is everything the repository owes itself. A sprint is the
slice somebody actually picked up. The timeline says when it lands, and how much to trust
that.

Both come with the scale profile. A solo repository does not need them.

## Opening a sprint

A sprint is a stretch of work with an owner, a goal and a target date everybody agreed to.
One file per sprint, one folder per team: `docs/sprints/<team>/<sprint>.md`.

```
> let's start a sprint for dispatch - reassignment and the courier notification, two weeks
```

The word is borrowed from Scrum, the rest is not: no story points, no velocity to commit to,
no prescribed ceremony. The date can move, and the record that it moved stays
([ADR-041](../decision-records/ADR-041-the-bounded-period-of-work-is-called-a-sprint.md)).

`sprint-open` creates the file and moves the chosen items out of the backlog into it. An
item is in the backlog or in exactly one sprint - never both, never two. `sprint-guard`
fails the build when that stops being true, because "what are we doing right now" must have
one answer.

## Reading it during the sprint

```
> how is the dispatch sprint going?
```

You get the sprint back as a board:

```figure
<div class="win">
  <div class="win-bar"><span class="win-dots"><i></i><i></i><i></i></span><span class="win-ask">&gt; how is the dispatch sprint going?</span></div>
  <div class="win-body">
<svg viewBox="0 0 700 300" role="img" aria-label="Sprint board: two items done, three in progress of which one is blocked on NOTIF-6, one not started">
  <text class="bd-lane" x="5" y="14" fill="#34d399">done &#183; 2</text>
  <line class="bd-rule" x1="5" y1="22" x2="223" y2="22" stroke="#34d399"/>
  <rect class="bd-card" x="5" y="34" width="218" height="78" rx="9"/>
  <text class="bd-id" x="17" y="55" fill="#34d399">OVR-1</text>
  <text class="bd-title" x="17" y="74">Expected duration per job</text>
  <text class="bd-title" x="17" y="88">type</text>
  <text class="bd-who" x="17" y="103">Ada</text>
  <rect class="bd-card" x="5" y="126" width="218" height="78" rx="9"/>
  <text class="bd-id" x="17" y="147" fill="#34d399">OVR-2</text>
  <text class="bd-title" x="17" y="166">A job is overrunning past</text>
  <text class="bd-title" x="17" y="180">its end</text>
  <text class="bd-who" x="17" y="195">Ada</text>
  <text class="bd-lane" x="238" y="14" fill="#ff7a2f">doing &#183; 3</text>
  <line class="bd-rule" x1="238" y1="22" x2="456" y2="22" stroke="#ff7a2f"/>
  <rect class="bd-card" x="238" y="34" width="218" height="78" rx="9"/>
  <text class="bd-id" x="250" y="55" fill="#ff7a2f">OVR-3</text>
  <text class="bd-title" x="250" y="74">The day view shows what is</text>
  <text class="bd-title" x="250" y="88">slipping</text>
  <text class="bd-who" x="250" y="103">Mira</text>
  <rect class="bd-card" x="238" y="126" width="218" height="78" rx="9"/>
  <text class="bd-id" x="250" y="147" fill="#ff7a2f">OVR-4</text>
  <text class="bd-title" x="250" y="166">Downstream impact: jobs</text>
  <text class="bd-title" x="250" y="180">now at risk</text>
  <text class="bd-who" x="250" y="195">Ravi</text>
  <rect class="bd-card" x="238" y="218" width="218" height="78" rx="9"/>
  <rect x="238" y="218" width="3.5" height="78" rx="2" fill="#e0685f"/>
  <text class="bd-id" x="250" y="239" fill="#e0685f">OVR-5</text>
  <text class="bd-tag" x="310" y="239">blocked</text>
  <text class="bd-title" x="250" y="258">`delayed` notification fires</text>
  <text class="bd-blocked" x="250" y="273">waiting on NOTIF-6</text>
  <text class="bd-who" x="250" y="288">Mira</text>
  <text class="bd-lane" x="471" y="14" fill="#8a8595">todo &#183; 1</text>
  <line class="bd-rule" x1="471" y1="22" x2="689" y2="22" stroke="#8a8595"/>
  <rect class="bd-card" x="471" y="34" width="218" height="78" rx="9"/>
  <text class="bd-id" x="483" y="55" fill="#8a8595">OVR-6</text>
  <text class="bd-title" x="483" y="74">Dana can silence a known</text>
  <text class="bd-title" x="483" y="88">overrun</text>
  <text class="bd-who" x="483" y="103">nobody yet</text>
</svg>
  </div>
</div>
```

Every item names who is holding it right now. An empty assignee is a gap you can see today
rather than one you find out about at the end.

A blocked item stays in `doing` and says what it is waiting on. In the board above, OVR-5
waits on NOTIF-6, a decision still in the backlog. `sprint-guard` checks that reference too:
a block that points at finished or deleted work fails.

Changes mid-sprint are things you say:

```
> OVR-3 is done, and Ravi is taking OVR-6
```

## Closing a sprint

```
> the sprint is over - close it
```

`sprint-close` checks each item against its definition of done, returns whatever did not
finish to the backlog, and writes one outcome block into the sprint file: what actually
finished inside the window.

Do not skip this. That block is the only data the next forecast has, and nobody can
reconstruct it afterwards.

## Asking when it lands

```
> when does billing ship? are we on track?
```

`timeline-update` reads every sprint and writes the answer to `docs/sprints/TIMELINE.md`.
Every number is labelled as measured or estimated. What you get depends on what the
repository can honestly support:

- **Three or more closed sprints:** a projection from measured throughput - what your team
  actually finished, not what anyone estimated.
- **Fewer than three, items have sizes:** the shape of what is left - heavier or lighter
  than the last sprint - and no date. A size is never turned into a duration.
- **Fewer than three, no sizes:** what is in flight, and no date.

Three is not a magic number. Below it, one unusual sprint dominates the average. The
reasoning is in
[ADR-029](../decision-records/ADR-029-measurement-forecasts-sizes-only-cold-start.md).

## What a timeline looks like

From a repository with three closed sprints behind it:

```figure
<div class="win">
  <div class="win-bar"><span class="win-dots"><i></i><i></i><i></i></span><span class="win-ask">&gt; when does overrun-detection land? are we on track?</span></div>
  <div class="win-body">
<svg viewBox="0 0 700 210" role="img" aria-label="Sprint overrun-detection: opened 20 July, target 14 August, measured projection 13 to 17 August, current pace projects 28 August">
  <text class="tl-title" x="46" y="18">dispatch / overrun-detection</text>
  <text class="tl-meta" x="46" y="34">2 of 6 done &#183; 13 days elapsed</text>

  <line class="tl-axis" x1="46" y1="150" x2="646" y2="150"/>
  <g class="tl-tick">
    <line x1="46" y1="146" x2="46" y2="154"/><text x="46" y="170">20 Jul</text>
    <line x1="232" y1="146" x2="232" y2="154"/><text x="232" y="170">2 Aug</text>
    <line x1="403" y1="146" x2="403" y2="154"/><text x="403" y="170">14 Aug</text>
    <line x1="603" y1="146" x2="603" y2="154"/><text x="603" y="170">28 Aug</text>
  </g>

  <rect class="tl-bar" x="46" y="62" width="357" height="20" rx="5"/>
  <rect class="tl-done" x="46" y="62" width="119" height="20" rx="5"/>
  <text class="tl-label" x="54" y="77">2 of 6 done</text>

  <rect class="tl-proj" x="389" y="96" width="57" height="14" rx="4"/>
  <text class="tl-proj-label" x="456" y="107">13-17 Aug &#183; measured, from three closed sprints</text>

  <g class="tl-now">
    <line x1="232" y1="50" x2="232" y2="150"/>
    <text x="232" y="46" text-anchor="middle">today</text>
  </g>
  <g class="tl-target">
    <line x1="403" y1="56" x2="403" y2="150"/>
    <circle cx="403" cy="56" r="4"/>
    <text x="403" y="46" text-anchor="middle">target</text>
  </g>
  <g class="tl-risk">
    <line x1="603" y1="120" x2="603" y2="150" stroke-dasharray="3 3"/>
    <circle cx="603" cy="120" r="4"/>
    <text x="603" y="136" text-anchor="end">28 Aug if today's pace holds</text>
  </g>
</svg>
  </div>
</div>
```

Thirteen days in, two of six items are done. The bar is the projection from the team's
measured history. The dashed marker is what today's slower pace implies. Both are shown,
with the arithmetic, so you can see which number you are reading.

A date without its confidence is what teaches people to distrust plans. This one always
says how it was reached.

## Where to go next

- [The backlog](tracking-work.md) - where sprint items come from and go back to.
- [The dashboard](dashboard.md) - sprints and the timeline on one page, for people who
  never open the repository.
- [What a sprint file contains](../tree/docs-sprints.md).
