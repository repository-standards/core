# Tracking the work - backlog, sprints, timeline

The work lives in the repository, next to the code it is about. Three files answer the
three questions people actually ask: what do we still owe, what are we doing right now, and
when does it land.

You do not maintain them by hand. You say what happened, and the agent updates the right
file. Nobody keeps a second board in sync.

## What is where

All three live under `docs/`:

- **`backlog.md`** - what do we still owe ourselves. Every repository has this one. The
  rest of this page is about it.
- **`sprints/<team>/<sprint>.md`** - what did we commit to, and by when. See
  [Sprints and the timeline](sprints-and-timeline.md).
- **`sprints/TIMELINE.md`** - when does it land. Same page.

And one page for reading all of it without opening a file:
[the dashboard](dashboard.md).

Sprints and the timeline come with the scale profile - for repositories whose work reaches
people outside the conversation. A solo repository has the backlog and needs nothing else.
It can still turn sprints on; they just do not arrive by default.

## Adding to the backlog

This is the thing you will do most, and it costs one sentence in the middle of other work:

```
> the export dies when it times out, there is no retry - not fixing it in this change,
> write it down so we do not lose it
```

```
> btw the invoice PDF has no VAT number - park it
```

`add-to-backlog` files one row and you keep going. The row says where it came from, which
role has to act, why it is worth doing and what done looks like. An item with no done
condition never leaves, so it does not get in without one.

Work that serves nobody outside the repository - a missing decision record, dead code - is
filed for `Maintainer (internal)`.

## What the backlog looks like

One ordered list. Top is next.

```figure
<div class="win">
  <div class="win-bar"><span class="win-dots"><i></i><i></i><i></i></span><span class="win-ask">&gt; what is in the pool right now?</span></div>
  <div class="win-body">
<svg viewBox="0 0 700 214" role="img" aria-label="The backlog pool, ordered - top is next">
  <text class="bd-lane" x="6" y="14">the pool &#183; ordered by risk x leverage, top is next</text>
  <rect class="bd-card" x="6" y="30" width="688" height="38" rx="8"/>
  <rect x="6" y="30" width="3.5" height="38" rx="2" fill="#ff7a2f"/>
  <text class="bd-id" x="20" y="54" fill="#ff7a2f">INV-3</text>
  <text class="bd-title" x="106" y="54">Credit note for a job invoiced in error</text>
  <text class="bd-tag" x="470" y="54">invoicing</text>
  <text class="bd-tag" x="596" y="54">dev</text>
  <text class="bd-size" x="676" y="54">M</text>
  <rect class="bd-card" x="6" y="75" width="688" height="38" rx="8"/>
  <rect x="6" y="75" width="3.5" height="38" rx="2" fill="#a884ff"/>
  <text class="bd-id" x="20" y="99" fill="#a884ff">NOTIF-6</text>
  <text class="bd-title" x="106" y="99">Decide what happens when a customer opts out</text>
  <text class="bd-tag" x="470" y="99">notifications</text>
  <text class="bd-tag" x="596" y="99">product</text>
  <text class="bd-size" x="676" y="99">S</text>
  <rect class="bd-card" x="6" y="120" width="688" height="38" rx="8"/>
  <rect x="6" y="120" width="3.5" height="38" rx="2" fill="#ff7a2f"/>
  <text class="bd-id" x="20" y="144" fill="#ff7a2f">INV-4</text>
  <text class="bd-title" x="106" y="144">Invoice PDF carries the business's VAT number</text>
  <text class="bd-tag" x="470" y="144">invoicing</text>
  <text class="bd-tag" x="596" y="144">product</text>
  <text class="bd-size" x="676" y="144">S</text>
  <rect class="bd-card" x="6" y="165" width="688" height="38" rx="8"/>
  <rect x="6" y="165" width="3.5" height="38" rx="2" fill="#34d399"/>
  <text class="bd-id" x="20" y="189" fill="#34d399">SCH-9</text>
  <text class="bd-title" x="106" y="189">Recurring jobs survive a bank holiday</text>
  <text class="bd-tag" x="470" y="189">scheduling</text>
  <text class="bd-tag" x="596" y="189">dev</text>
  <text class="bd-size" x="676" y="189">L</text>
</svg>
  </div>
</div>
```

Three things about a row are worth knowing:

- **Why and done-when.** A row six months old can still justify itself, and it can still
  leave.
- **Source.** Every row names where it came from: `onboarding`, `spec-delta`, `drift`,
  `decision`, `discovery` or `asked`.
- **No assignee.** Nobody has picked up an item in the pool. It gets a holder when it moves
  into a sprint.

To read it back, ask:

```
> show me the backlog
```

```
> what is in the backlog for payments?
```

`show-backlog` builds [the dashboard](dashboard.md) and gives you the page plus the two or
three numbers that answer your question. A narrower question is answered straight from the
file.

## If you already have a tracker

Keep it. The in-repo backlog is for teams who would rather not run a tracker at all, and
nothing breaks if you keep your board.

The usual split is: the repository holds the intents, the tracker holds the execution
history, and a one-way bridge joins them
([ADR-010](../decision-records/ADR-010-artifact-lifecycle-and-tracker.md)). GitHub Issues,
Jira and Linear all fit. Only Jira has been proven in the field so far - see the
[open question](../open-questions/default-tracker.md).

The Jira bridge is the worked example. It is not shipped with the standard; it is a small
generator that follows three rules:

- **It only writes forward.** It reads the repository and creates issues. The one thing it
  writes back is the new issue key, so the next run knows what already exists.
- **It never edits an issue it did not just create.** If somebody moved or renamed a card,
  that stays.
- **It is a dry run by default.** You see the plan, then pass `--apply`.

| In the repository | In Jira | How it is keyed |
|---|---|---|
| a capability | an epic | named in front matter; referenced, never created |
| a backlog intent | a Story under that epic | the key in front matter; created once, reused after |
| a task the sprint broke the intent into | a Sub-task under that Story | the task id in the summary, `[T003] ...` |
| a decision the intent is waiting on | its own Story that blocks the intent's | its own front-matter key |

If you want tracker keys stored in the repository, they go in the optional
[tracker-sync](tracker-sync.md) sidecar, never in a spec or a backlog row.

## What this is not

- **Not a platform.** Permissions, portfolio views and the workflows of other departments
  are not here. If you need those, keep the tracker and bridge it.
- **Not estimation ceremony.** A size is a hint to split an item and a fallback before the
  first sprints close. An item that does not fit its sprint is split, not re-sized
  ([ADR-029](../decision-records/ADR-029-measurement-forecasts-sizes-only-cold-start.md)).
- **Not a history.** These files are the current state. What happened and why goes in the
  sprint's closing note, or in a decision record.

## Whose job this is

Mostly the product owner's - the rest of that job is on the
[product work page](product-work.md). But adding to the backlog belongs to whoever noticed
the thing, which is usually a developer mid-change. That is why it costs one sentence.
