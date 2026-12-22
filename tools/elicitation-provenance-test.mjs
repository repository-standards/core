#!/usr/bin/env node
// elicitation-provenance-test - the ledger check, run against whole throwaway repos.
//
// Each case builds a repo in a temp dir and runs the shipped script inside it, because what
// it keys off - the ledger, the backlog, the manifest and which artifacts exist - are facts
// about a working tree, not arguments. Testing it with stubbed inputs would prove the parser
// works and leave the part that decides untested.
//
// The pair that matters most is the pending rule, asserted in both directions: an artifact
// the adoption wrote stops `pending` from being true, and a template that merely shipped
// there does not. Only the first is a finding; the second is every freshly adopted repo, and
// a guard red on arrival is a guard someone deletes.
//
// Which is why each repo here has real git history rather than a flat directory. The rule
// turns on who wrote a file and when, so a case built without history could only assert that
// the file exists - and "exists" was the wrong rule twice: it fails every brownfield repo,
// whose decision records predate the standard by years.
//
// Usage: node tools/elicitation-provenance-test.mjs
// Zone 1 tooling - never shipped.

import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync, readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";

const SCRIPT = resolve("standard/scripts/elicitation-provenance.mjs");
const POINTS = resolve("standard/.claude/elicitation/points.json");

// The record is the table; the harvest section sits below it and is where the parser stops.
// Fixtures build the same order the shipped ledger has, or they would be testing a shape no
// repository carries.
const HARVEST = "\n## Questions this run asked that no point declares\n";
const HEAD = "| Point | State | Answered by | When | Landed in | Backlog row |\n|---|---|---|---|---|---|\n";
const row = (id, state, who = "-", when = "-", landed = "-", backlog = "-") =>
  `| \`${id}\` | ${state} | ${who} | ${when} | ${landed} | ${backlog} |\n`;

const DECLARED = JSON.parse(readFileSync(POINTS, "utf8")).points;

// Three ages of file, because the check has to tell them apart:
//   preexisting - committed before the standard arrived. The repository's own work.
//   adopted     - committed by the adoption, alongside `.standards-version`.
//   files       - written and not yet committed. The ordinary case: the gate runs mid-run.
//
// A repo is only what the case needs: no backlog file unless the case is about one, no
// artifacts unless the case is about them. Anything written unconditionally would trip the
// pending rule in every other case and hide what each one is actually asserting.
function repo({ ledger, backlog = null, files = {}, manifest = null, preexisting = null, adopted = null, sequence = null, git = true }) {
  const dir = mkdtempSync(join(tmpdir(), "prov-"));
  const write = (rel, body) => {
    mkdirSync(join(dir, dirname(rel)), { recursive: true });
    writeFileSync(join(dir, rel), body);
  };
  // -c rather than `git config`, so a developer's global hooks, signing key or default
  // branch name cannot decide whether these cases pass.
  const g = (...args) =>
    spawnSync("git", ["-C", dir, "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { encoding: "utf8" });
  if (git) g("init", "-q");
  const commit = (tree, message) => {
    for (const [rel, body] of Object.entries(tree)) write(rel, body);
    g("add", "-A");
    g("commit", "-q", "--no-verify", "-m", message);
  };

  if (preexisting) commit(preexisting, "the repository's own work, years before any of this");
  if (adopted) commit({ ".standards-version": "0.9.21\n", ...adopted }, "adopt repository-standards");
  // The order cases need more than two named buckets - an arbitrary run of commits, so the
  // guard and a Gate artifact can land in either order and the check reads which one actually
  // came first from the history itself, never from which bucket a case happened to name it.
  if (sequence) for (const { tree, message } of sequence) commit(tree, message);

  mkdirSync(join(dir, ".claude/elicitation"), { recursive: true });
  mkdirSync(join(dir, "docs"), { recursive: true });
  copyFileSync(POINTS, join(dir, ".claude/elicitation/points.json"));
  if (ledger !== null) writeFileSync(join(dir, "docs/adoption-provenance.md"), ledger);
  if (backlog !== null) writeFileSync(join(dir, "backlog.md"), backlog);
  for (const [rel, body] of Object.entries(files)) write(rel, body);
  if (manifest) writeFileSync(join(dir, "standard.manifest.json"), JSON.stringify(manifest, null, 2));
  return dir;
}

const sha = (body) => createHash("sha256").update(Buffer.from(body)).digest("hex");
const baseline = (override = {}) =>
  HEAD + DECLARED.map((p) => row(p.id, override[p.id]?.[0] ?? "pending", ...(override[p.id]?.slice(1) ?? []))).join("") + HARVEST;

const TEMPLATE = "# Personas\n\n<who this repo is for>\n";
// backlog.md is gated twice - by who owns the rows, and by whether tracked work lives here
// at all - so a fixture that writes one has to have answered both.
// A fixture that writes a manifest has reached adopt.profile, which the manifest's top-level
// `profile` is the artifact of. Cases about something else have to answer it or they fail for
// a reason they are not testing.
const LEDGER_FILE = "docs/adoption-provenance.md"; // the one path every fixture repo has
const WROTE_MANIFEST = { "adopt.profile": ["human", "owner", "2026-08-19", "standard.manifest.json"] };
const ANSWERED = {
  "adopt.backlog": ["human", "owner", "2026-08-19", LEDGER_FILE],
  "adopt.tracker": ["human", "owner", "2026-08-19", LEDGER_FILE],
};

// Every point answered, so the order cases below fail (or pass) on the order check alone -
// none of them is also meant to exercise the pending rule `baseline()` feeds.
const FULLY_ANSWERED = HEAD + DECLARED.map((p) => row(p.id, "human", "owner", "2026-08-19", LEDGER_FILE)).join("") + HARVEST;

const PASS = "PASS", FAIL = "FAIL";
const CASES = [
  ["a fresh scaffold is all pending, and nothing has been written over", { ledger: baseline() }, PASS],

  // The pending rule, both directions. Without the second case the first one is satisfied by
  // a check that simply fails whenever a gated file exists, which is every adopted repo.
  ["a point is not pending once an artifact it gates exists",
    { ledger: baseline(), files: { "docs/decision-records/ADR-001-thing.md": "# ADR-001\n" } }, FAIL],
  ["a shipped template sitting where it shipped is not somebody's answer",
    { ledger: baseline(WROTE_MANIFEST), files: { "docs/personas.md": TEMPLATE }, manifest: { files: [{ path: "docs/personas.md", sha256: sha(TEMPLATE) }] } }, PASS],
  ["the same template, written into, is",
    { ledger: baseline(WROTE_MANIFEST), files: { "docs/personas.md": "# Personas\n\nBusy owner Bogdan.\n" }, manifest: { files: [{ path: "docs/personas.md", sha256: sha(TEMPLATE) }] } }, FAIL],
  // adopt.layout gates a rename, not a file. Nothing here can reach it, and the check must
  // say so by passing rather than by inventing a trigger it cannot observe.
  ["a point that gates no path stays pending even in a repo that has built things",
    { ledger: HEAD + DECLARED.map((x) => (x.id === "adopt.layout" ? row(x.id, "pending") : row(x.id, "human", "owner", "2026-08-19", LEDGER_FILE))).join("") + HARVEST,
      files: { "docs/decision-records/ADR-001-thing.md": "# ADR-001\n" } }, PASS],

  // The brownfield pair. A repository that already had decision records is not a repository
  // that answered a question about them, and reading it that way made this check red on the
  // first run of every repo worth adopting.
  ["a record the repository wrote before the adoption is not evidence anyone was asked",
    { ledger: baseline(), preexisting: { "docs/decision-records/ADR-001-thing.md": "# ADR-001\n" } }, PASS],
  ["the same record, once the adoption edits it, is",
    { ledger: baseline(), preexisting: { "docs/decision-records/ADR-001-thing.md": "# ADR-001\n" },
      files: { "docs/decision-records/ADR-001-thing.md": "# ADR-001\n\n## Revisit when\n" } }, FAIL],
  // points.json rides in the adoption commit because that is where a real adoption puts it -
  // the layer lands before anything it gates. Committing the adoption without it would be
  // describing an update instead, which is the case below and behaves differently on purpose.
  ["a record the adoption committed counts too, not only one it left uncommitted",
    { ledger: baseline(), preexisting: { "README.md": "# app\n" },
      adopted: { "docs/decision-records/ADR-002-new.md": "# ADR-002\n", ".claude/elicitation/points.json": readFileSync(POINTS, "utf8") } }, FAIL],
  // The updater's case, and the reason the boundary is the point list rather than
  // `.standards-version`. This repo adopted the standard long ago and is only now taking the
  // elicitation layer: it has decision records, personas and a backlog, none of which any
  // question could have preceded. Measuring from the older marker would count all of it and
  // hand every existing adopter a ledger that is red before they have done anything - which
  // is how a guard gets deleted rather than followed.
  ["a repo taking this layer years after it adopted is not judged for what it wrote before",
    { ledger: baseline(),
      preexisting: { "README.md": "# app\n" },
      adopted: { "docs/decision-records/ADR-002-old.md": "# ADR-002\n", "docs/personas.md": "# Personas\n\nBogdan.\n" } }, PASS],

  // NEEDS-REVIEW-2: the [NEEDS REVIEW] marker (ADR-057, revised by ADR-058) names a backlog
  // row for every artifact a `suggest` or `stub` answer wrote. This reads the marker directly
  // out of the tree, independent of the per-question ledger rows checked above.
  ["a [NEEDS REVIEW] marker naming a backlog row that exists passes",
    { ledger: FULLY_ANSWERED, backlog: "| SEC-1 | confirm the incident note |\n",
      files: { "docs/decision-records/ADR-900-notes.md":
        "# ADR-900\n\n> [NEEDS REVIEW] drafted by the adoption run on 2026-09-03 from the incident\n> channel. Backlog: SEC-1.\n" } },
    PASS],
  ["a [NEEDS REVIEW] marker naming a backlog row that does not exist fails",
    { ledger: FULLY_ANSWERED, backlog: "| SEC-9 | something unrelated |\n",
      files: { "docs/decision-records/ADR-901-notes.md":
        "# ADR-901\n\n> [NEEDS REVIEW] drafted by the adoption run on 2026-09-03. Backlog: SEC-1.\n" } },
    FAIL, "which is not in the backlog"],
  // The id is read out of the block's prose, not out of its markup. `Backlog:\s*` spans the
  // newline but stops dead at the next line's `>`, so a marker whose id wrapped was reported
  // as naming no row at all - while naming one, two characters further on, in a form that
  // reads correctly to a person and that any repo wrapping prose at a column will produce.
  // The diagnosis was the expensive half: it points at the marker, and the marker is right.
  ["a [NEEDS REVIEW] marker whose backlog id wrapped onto the next line still names it",
    { ledger: FULLY_ANSWERED, backlog: "| DOC-3 | confirm the frame with the owner |\n",
      files: { "docs/decision-records/ADR-903-notes.md":
        "# ADR-903\n\n> [NEEDS REVIEW] drafted by the adoption run on 2026-09-03 from CLAUDE.md and\n> CONTRIBUTING.md as they were - dev confirms or rewrites.\n> Backlog:\n> DOC-3.\n" } },
    PASS],
  // And the wrap does not become a way to name a row that is not there.
  ["a wrapped backlog id naming a row that does not exist still fails",
    { ledger: FULLY_ANSWERED, backlog: "| SEC-9 | something unrelated |\n",
      files: { "docs/decision-records/ADR-904-notes.md":
        "# ADR-904\n\n> [NEEDS REVIEW] drafted by the adoption run on 2026-09-03.\n> Backlog:\n> DOC-3.\n" } },
    FAIL, "which is not in the backlog"],
  ["a marker quoted inside a fenced block is an example and names nothing",
    { ledger: FULLY_ANSWERED, backlog: "| SEC-9 | something unrelated |\n",
      files: { "docs/decision-records/ADR-905-the-marker.md":
        "# ADR-905\n\nThe marker looks like this:\n\n```markdown\n> [NEEDS REVIEW] drafted by the adoption run. Backlog: SEC-1.\n```\n" } },
    PASS],
  ["a [NEEDS REVIEW] marker with no backlog row named fails",
    { ledger: FULLY_ANSWERED, backlog: "| SEC-1 | confirm the incident note |\n",
      files: { "docs/decision-records/ADR-902-notes.md":
        "# ADR-902\n\n> [NEEDS REVIEW] nothing written here yet.\n" } },
    FAIL, "names no backlog row"],
  // The elicitation README ships two illustrative marker blocks of its own, naming backlog
  // rows no real repo has (PERSONAS-1, ADR-013-1). Reading those as live markers would fail
  // every adopter who has never touched the file - scaffolding is excluded from this scan for
  // exactly that reason, the same helper `template()` already uses to tell a shipped README
  // from a repo's own content.
  ["the shipped elicitation README's own illustrative markers are not read as live ones",
    { ledger: FULLY_ANSWERED,
      files: { "standard/.claude/elicitation/README.md":
        "# Elicitation\n\n" +
        "> [NEEDS REVIEW] drafted by the adoption run on 2026-09-03 from the route table and\n> `roles.js`. Backlog: PERSONAS-1.\n\n" +
        "> [NEEDS REVIEW] nothing written here yet; should hold the datastore decision and why.\n> Backlog: ADR-013-1.\n" } },
    PASS],
  // docs/quick-start.md unpacks the standard into .repository-standards/, whose own specs carry
  // live markers naming rows in the standard's backlog, not the adopter's.
  ["the standard's checkout in .repository-standards/ is not read as the adopter's own files",
    { ledger: FULLY_ANSWERED,
      files: { ".repository-standards/specs/dashboard/spec.md":
        "# Dashboard\n\n> [NEEDS REVIEW] scope drafted by the run. Backlog: DASHBOARD-SCOPE-1.\n" } },
    PASS],
  ["the same file anywhere else in the repository still counts",
    { ledger: FULLY_ANSWERED,
      files: { "specs/dashboard/spec.md":
        "# Dashboard\n\n> [NEEDS REVIEW] scope drafted by the run. Backlog: DASHBOARD-SCOPE-1.\n" } },
    FAIL, "which is not in the backlog"],
  // Non-fatal companion: a `provisional` row promises the artifact it produced carries the
  // marker, but the row is only a promise. This warns - never fails - when none of the
  // point's gated paths actually carry it; the marker is how a person finds the gap later,
  // not a precondition for the row.
  ["a provisional row whose gated file carries no marker warns, and still passes",
    { ledger: baseline({ ...ANSWERED, "adopt.personas": ["provisional", "-", "-", "docs/personas.md", "BL-77"] }),
      backlog: "| BL-77 | verify the personas with the owner |",
      files: { "docs/personas.md": "# Personas\n\nBogdan, Olga.\n" } },
    PASS, "gate a path with no [NEEDS REVIEW] marker found in it"],
  ["a provisional row whose gated file carries the marker does not warn",
    { ledger: baseline({ ...ANSWERED, "adopt.personas": ["provisional", "-", "-", "docs/personas.md", "BL-77"] }),
      backlog: "| BL-77 | verify the personas with the owner |",
      files: { "docs/personas.md":
        "# Personas\n\n> [NEEDS REVIEW] drafted by the adoption run on 2026-09-03 from the routes table. Backlog: BL-77.\n\nBogdan, Olga.\n" } },
    PASS, undefined, "no [NEEDS REVIEW] marker found in it"],
  ["outside a git work tree the pending rule stands down rather than passing quietly",
    { ledger: baseline(), files: { "docs/decision-records/ADR-001-thing.md": "# ADR-001\n" }, git: false },
    PASS, "not a git work tree"],

  ["no ledger at all fails - absence is the state this exists to make visible", { ledger: null }, FAIL],
  // Dropping the section is how the standard would stop learning: the run still passes every
  // point, and the questions it had to invent leave no trace at all.
  ["a ledger with no section for the questions the point list did not have fails",
    { ledger: baseline().replace(HARVEST, "\n") }, FAIL],
  ["a required point with no row fails", { ledger: HEAD + row("adopt.intent", "pending") + HARVEST }, FAIL],
  ["a state the point forbids fails", { ledger: baseline({ "adopt.personas": ["inferred"] }) }, FAIL],
  ["provisional with no backlog row named fails", { ledger: baseline({ "adopt.personas": ["provisional"] }) }, FAIL],
  ["provisional naming a backlog row that does not exist fails",
    { ledger: baseline({ ...ANSWERED, "adopt.personas": ["provisional", "-", "-", "docs/personas.md", "BL-77"] }), backlog: "| BL-12 | something else |" }, FAIL],
  ["provisional naming a row that is really there passes",
    { ledger: baseline({ ...ANSWERED, "adopt.personas": ["provisional", "-", "-", "docs/personas.md", "BL-77"] }), backlog: "| BL-77 | verify the personas with the owner |" }, PASS],
  ["human without who or when fails", { ledger: baseline({ "adopt.personas": ["human"] }) }, FAIL],

  // gate_alternatives: on the brownfield route green.stack stays pending for good, and the
  // manifest it shares with adopt.stack was written under adopt.stack's answer.
  ["a brownfield stack manifest under adopt.stack leaves green.stack legally pending",
    { ledger: baseline({ "adopt.stack": ["human", "owner", "2026-12-20", "stack.manifest.json"] }), files: { "stack.manifest.json": "{}\n" } }, PASS],
  ["a stack manifest written with neither stack point answered fails",
    { ledger: baseline(), files: { "stack.manifest.json": "{}\n" } }, FAIL],

  // adopt.delegate: each delegated point is an ordinary provisional row with its own backlog row.
  ["points delegated as provisional, one backlog row each, pass",
    { ledger: baseline({ ...ANSWERED, "adopt.delegate": ["human", "owner", "2026-12-20", LEDGER_FILE],
      "adopt.personas": ["provisional", "-", "2026-12-20", "docs/personas.md", "DEL-1"],
      "adopt.records": ["provisional", "-", "2026-12-20", "docs/decision-records/", "DEL-2"] }),
      backlog: "| DEL-1 | review the roles decided for you |\n| DEL-2 | review how records were handled |\n" }, PASS],
  ["a delegated point whose backlog row was never written fails",
    { ledger: baseline({ ...ANSWERED, "adopt.delegate": ["human", "owner", "2026-12-20", LEDGER_FILE],
      "adopt.personas": ["provisional", "-", "2026-12-20", "docs/personas.md", "DEL-1"],
      "adopt.records": ["provisional", "-", "2026-12-20", "docs/decision-records/", "DEL-2"] }),
      backlog: "| DEL-1 | review the roles decided for you |\n" }, FAIL],
  ["the delegation itself cannot be provisional - handing decisions away is the owner's call",
    { ledger: baseline({ "adopt.delegate": ["provisional", "-", "2026-12-20", "docs/adoption-intake.md", "DEL-0"] }), backlog: "| DEL-0 | x |\n" }, FAIL],
  ["human naming who and when passes", { ledger: baseline({ "adopt.personas": ["human", "owner", "2026-08-19", "docs/personas.md"] }), files: { "docs/personas.md": "# Personas\n" } }, PASS],
  ...[
    ["a human row filled with placeholders fails", ["x", "x", "x"], FAIL, "does not say who"],
    ["a human row answered by a question mark fails", ["?", "?", "?"], FAIL, "does not say who"],
    ["a human row with a name but no real date fails", ["Ada", "x", "docs/roles.md (two roles)"], FAIL, "not a YYYY-MM-DD date"],
    ["a human row dated on a day that does not exist fails", ["Ada", "2026-02-31", "docs/roles.md (two roles)"], FAIL, "not a YYYY-MM-DD date"],
    ["a human row that does not say where the answer landed fails", ["Ada", "2026-08-19", "-"], FAIL, "where the answer landed"],
    ["a human row naming a file that is not there fails", ["Ada", "2026-08-19", "docs/nowhere.md"], FAIL, "which does not exist"],
    ["a human row that lands in a section, a glob or prose passes", ["Żaneta Ś. (by mail)", "2026-08-19", "`specs/*/spec.md` - Clarifications section"], PASS],
  ].map(([name, cells, expected, wants]) => [name, { ledger: baseline({ "adopt.personas": ["human", ...cells] }) }, expected, wants]),
  ["a row for a point nobody declares fails rather than being ignored", { ledger: baseline().replace(HARVEST, row("adopt.renamed-away", "human", "owner", "2026-08-19") + HARVEST) }, FAIL],
  ["a row with the wrong number of cells is reported, not skipped", { ledger: baseline().replace(HARVEST, "| `adopt.gone` | human | owner |\n" + HARVEST) }, FAIL],
  // The harvest table names candidate ids in a four-cell row - which is what the rule above
  // rejects. The record is the table before that heading, and nothing after it is a row.
  ["a candidate id written into the harvest table is not read as a malformed record row",
    { ledger: baseline() + "\n| Question asked | Which answer led | What was chosen | Worth declaring? |\n|---|---|---|---|\n| `adopt.tracker` | fold it in | fold it in | yes |\n" }, PASS],
  ["a fully answered ledger passes on a repo that built things",
    { ledger: FULLY_ANSWERED, files: { "docs/decision-records/ADR-001-thing.md": "# ADR-001\n" } }, PASS],

  // Order: the guard must reach a commit before any Gate artifact it exists to protect does.
  // A fully answered ledger keeps every one of these on the order check alone - nothing here
  // is meant to also exercise the pending rule above.
  ["the guard landing before a Gate artifact is not flagged",
    { ledger: FULLY_ANSWERED,
      sequence: [
        { tree: { ".claude/elicitation/points.json": readFileSync(POINTS, "utf8") }, message: "land the elicitation guard" },
        { tree: { "docs/adoption-intake.md": "# intake\n" }, message: "write the intake record" },
      ] }, PASS],
  ["a Gate artifact committed before the guard lands is flagged, blocking",
    { ledger: FULLY_ANSWERED,
      sequence: [
        { tree: { "docs/adoption-intake.md": "# intake\n" }, message: "write the intake record" },
        { tree: { ".claude/elicitation/points.json": readFileSync(POINTS, "utf8") }, message: "land the elicitation guard, late" },
      ] }, FAIL, "before the elicitation guard landed"],
  ["outside a git work tree the order check stands down too, not just the pending rule",
    { ledger: FULLY_ANSWERED, files: { "docs/adoption-intake.md": "# intake\n" }, git: false }, PASS, "not a git work tree"],
  ["a Gate artifact from before the guard existed here is not retroactively flagged on update-to-latest",
    { ledger: FULLY_ANSWERED,
      sequence: [
        { tree: { ".standards-version": "0.5.0\n", "README.md": "# app\n" }, message: "adopt repository-standards, long ago" },
        { tree: { "docs/adoption-assessment.md": "# assessment\n" }, message: "write the assessment" },
        { tree: { ".claude/elicitation/points.json": readFileSync(POINTS, "utf8") }, message: "catch up: land the elicitation guard" },
      ] }, PASS, "prior alignment"],
  // History cannot be rewritten, so the only way past a real finding is a person reading the
  // artifact after the fact and signing it - a filled row, for that artifact, not another one.
  ...[
    ["a Gate artifact committed before the guard passes once a person signs a review of it",
      "| `docs/adoption-intake.md` | owner | 2026-11-12 | read in full; every answer still holds |", PASS, "reviewed after the fact"],
    ["a review row with a placeholder in it is no review",
      "| `docs/adoption-intake.md` | <who> | 2026-11-12 | <what the review found> |", FAIL, "Written before the guard"],
    ["a review of a different artifact does not clear the one flagged",
      "| `docs/adoption-assessment.md` | owner | 2026-11-12 | read in full |", FAIL, "before the elicitation guard landed"],
  ].map(([name, reviewRow, expected, wants]) => [name,
    { ledger: FULLY_ANSWERED + "\n## Written before the guard\n\n| Artifact | Reviewed by | Date | What the review found |\n|---|---|---|---|\n" + reviewRow + "\n",
      sequence: [
        { tree: { "docs/adoption-intake.md": "# intake\n" }, message: "write the intake record" },
        { tree: { ".claude/elicitation/points.json": readFileSync(POINTS, "utf8") }, message: "land the elicitation guard, late" },
      ] }, expected, wants]),
];

let bad = 0;
for (const [name, spec, expected, wants, notWants] of CASES) {
  const dir = repo(spec);
  const run = spawnSync("node", [SCRIPT], { cwd: dir, encoding: "utf8" });
  const got = run.status === 0 ? PASS : FAIL;
  const out = run.stdout + run.stderr;
  // A case that stands down has to be seen standing down. Passing is what a working check
  // and a check that gave up look like from the exit code alone. `notWants` is the other
  // direction, for a non-fatal message that must not appear when nothing prompted it.
  const ok = got === expected && (!wants || out.includes(wants)) && (!notWants || !out.includes(notWants));
  if (!ok) bad++;
  console.log(`  ${ok ? "ok  " : "FAIL"}  ${name}${ok ? "" : `\n          got ${got}: ${(run.stdout + run.stderr).trim().split("\n").slice(0, 3).join(" / ")}`}`);
  rmSync(dir, { recursive: true, force: true });
}

console.log(bad ? `\nelicitation-provenance-test: FAIL - ${bad}/${CASES.length}` : `\nelicitation-provenance-test: OK - ${CASES.length} cases`);
process.exit(bad ? 1 : 0);
