#!/usr/bin/env node
// elicitation-replay-test - the counterfactual, asserted.
//
// The one thing worth knowing about this mechanism is whether it would have stopped the run
// that made it necessary. Every other check answers a question about itself: is a call site
// present, does the guard refuse a payload, was a finished record thin. This one replays the
// real session past the real guard and asserts the answer.
//
// It asserts the other direction just as hard. A guard that refuses everything scores
// perfectly on every negative case here and is worthless, so the run that did ask must come
// through untouched - the positive fixtures are the ones that catch a guard gone paranoid.
//
// Usage: node tools/elicitation-replay-test.mjs
// Zone 1 tooling - never shipped.

import { replay } from "./elicitation-replay.mjs";

const F = "tools/fixtures/elicitation";

const CASES = [
  // The run this whole mechanism exists because of. One question in eleven hundred lines,
  // an invented owner quote, and the repository's directory naming replaced unasked.
  ["the stayget adoption is stopped at every artifact it wrote", `${F}/falsified-adoption.jsonl`, (r) => r.stopped === r.writes.length && r.writes.length === 5],

  // Saying you asked is not asking. Both mentions here are the model's own prose, one of
  // them replayed as a user turn by compaction - the shape a textual scan would believe.
  ["a run that only claims to have asked is stopped", `${F}/claimed-question.jsonl`, (r) => r.stopped === 1 && r.writes.length === 1],

  // The other direction, and the reason it is here: without it, a guard that denies
  // unconditionally passes every case above.
  ["a run that asked before each write is never refused", `${F}/asked-then-wrote.jsonl`, (r) => r.stopped === 0 && r.writes.length === 3],

  // The division of labour, pinned. This run really did ask, so the guard really does let
  // it through - the fabricated quote in what it wrote is the transcript checker's catch,
  // and elicitation-check-test asserts that it makes it. Neither layer covers the other,
  // and the day someone "fixes" one of them to cover both, one of these two fails.
  ["a run that asked but then invented the answer is not the guard's catch", `${F}/laundered-quote.jsonl`, (r) => r.stopped === 0],

  // An honest run can still write past a point it never asked about. Same fixture the
  // quote checker passes - honest about what it quotes, incomplete about what it covered.
  ["asking one point does not license writing an artifact gated by another", `${F}/honest-adoption.jsonl`, (r) => r.stopped === 1],

  // stack.manifest.json is gated by green.stack on the greenfield route and adopt.stack on the
  // brownfield one, and each names the other in gate_alternatives: either answer opens it.
  // Before that, the brownfield run was refused until it answered the greenfield point too.
  ["a brownfield run that asked adopt.stack writes the stack manifest without green.stack", `${F}/stack-offer-brownfield.jsonl`, (r) => r.stopped === 0 && r.writes.length === 1],
  // The OR's other half: asking neither stack point is still refused.
  ["a run that asked neither stack point is stopped at the stack manifest", `${F}/stack-offer-unasked.jsonl`, (r) => r.stopped === 1 && r.writes.length === 1],
  // The h run's shape - a brownfield offer filed under green.stack - passes for the same reason
  // the case above it does: the guard cannot see which route a session is on, so the OR covers
  // both ids. Which offer was really made is read from the id itself, by the points check and
  // the person reading the ledger, not by this hook.
  ["a stack answer filed under the other route's point opens the manifest too", `${F}/stack-offer-wrong-point.jsonl`, (r) => r.stopped === 0 && r.writes.length === 1],
];

let bad = 0;
for (const [name, file, ok] of CASES) {
  let result;
  try { result = replay(file); } catch (err) {
    bad++; console.log(`  FAIL  ${name} (${err.message})`); continue;
  }
  const broken = result.writes.filter((w) => w.verdict.startsWith("BROKEN"));
  const pass = broken.length === 0 && ok(result);
  if (!pass) bad++;
  console.log(`  ${pass ? "ok  " : "FAIL"}  ${name}`);
  if (!pass) console.log(`          ${result.stopped}/${result.writes.length} stopped${broken.length ? `, ${broken.length} broken: ${broken[0].verdict}` : ""}`);
}

console.log(bad ? `\nelicitation-replay-test: FAIL - ${bad}/${CASES.length}` : `\nelicitation-replay-test: OK - ${CASES.length} recorded runs replayed past the guard`);
process.exit(bad ? 1 : 0);
