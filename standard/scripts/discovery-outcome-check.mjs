#!/usr/bin/env node
// Discovery outcome guard (standard ADR-066).
//
// A discovery entry is material, and material that feeds nothing is litter: agents read a
// dossier as context and cannot tell digested-and-dropped from still-waiting-for-a-decision.
// So every entry's `Outcome` must point somewhere a person will act on:
//
//   - an OPEN backlog row that triages it (in the pool or in a sprint, not `done`) - the
//     evaluation of whether the material is worth keeping, and what it should become;
//   - or what it already became - an idea, a spec, a decision record, or a later backlog row.
//
// Violations, per entry file `docs/discovery/<topic>/<YYYY-MM-DD>-<source>.md`:
//   1. no `Outcome` field at all;
//   2. `none yet` (or empty, or the template placeholder) - nothing routes it;
//   3. a reference that resolves nowhere - an id that is no backlog row and no record, a path
//      that is not in the repository;
//   4. the only reference is a triage row that has closed (archived, or `done`) - the row's
//      answer never made it back to the entry;
//   5. a path that exists and is no destination - outside the repository, a README, the pool or
//      archive file as a whole, or discovery material itself;
//   6. a markdown file in a topic folder that is not named like an entry, which 1-5 never read.
//
// Skips itself where there is no `docs/discovery/`.
//
// What this does NOT check: whether the triage was any good. It catches the entry nobody owns,
// not the lazy verdict (standard ADR-038: structure, not substance).
//
// Usage:
//   node scripts/discovery-outcome-check.mjs          # warn, exit 0
//   node scripts/discovery-outcome-check.mjs --block  # exit 1 on any violation
//
// No dependencies (Node built-ins only). Place at scripts/discovery-outcome-check.mjs.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, isAbsolute, join, normalize } from "node:path";

const block = process.argv.slice(2).includes("--block");

const DISCOVERY = "docs/discovery";
const POOLS = ["docs/backlog.md", "backlog.md"];
const ARCHIVES = ["docs/backlog-archive.md", "backlog-archive.md"];
const SPRINTS = "docs/sprints";
const RECORDS = "docs/decision-records";

const ENTRY_FILE = /^\d{4}-\d{2}-\d{2}-.+\.md$/;
const ID = /^[A-Z][A-Z0-9]*-[A-Za-z0-9-]+$/;
const NOTHING = /^(none( yet)?|-|tbd|todo|n\/a)?$/i;

const read = (p) => (existsSync(p) ? readFileSync(p, "utf8") : "");
const cellsOf = (line) => line.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const unwrap = (cell) => (cell ?? "").replace(/^[`*_\s]+/, "").replace(/[`*_\s]+$/, "");

// Table rows a reader sees: skip HTML comments and fenced blocks, where templates teach shapes.
function visibleLines(text) {
  const out = [];
  let commented = false;
  let fenced = false;
  for (const raw of text.split("\n")) {
    const src = raw.trim();
    if (!commented && /^(```|~~~)/.test(src)) {
      fenced = !fenced;
      continue;
    }
    let rest = src;
    let visible = "";
    while (rest) {
      if (commented) {
        const end = rest.indexOf("-->");
        if (end === -1) break;
        commented = false;
        rest = rest.slice(end + 3);
      } else {
        const start = rest.indexOf("<!--");
        if (start === -1) {
          visible += rest;
          break;
        }
        visible += rest.slice(0, start);
        commented = true;
        rest = rest.slice(start + 4);
      }
    }
    out.push(fenced ? "" : visible.trim());
  }
  return out;
}

// id -> status for every row in a file, status read by column name.
function rowsOf(path) {
  const rows = new Map();
  let header = null;
  for (const line of visibleLines(read(path))) {
    if (!line.startsWith("|")) {
      header = null;
      continue;
    }
    const cells = cellsOf(line);
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    if (!header) {
      header = cells.map((c) => unwrap(c).toLowerCase());
      continue;
    }
    const id = unwrap(cells[0]);
    if (!ID.test(id)) continue;
    const si = header.indexOf("status");
    rows.set(id, si >= 0 ? unwrap(cells[si]).toLowerCase() : "");
  }
  return rows;
}

const firstThatExists = (paths) => paths.find((p) => existsSync(p)) ?? null;

function openRows() {
  const open = new Map();
  const files = [firstThatExists(POOLS)].filter(Boolean);
  if (existsSync(SPRINTS)) {
    for (const f of readdirSync(SPRINTS)) if (f.endsWith(".md") && !f.startsWith("_")) files.push(join(SPRINTS, f));
  }
  for (const f of files) for (const [id, status] of rowsOf(f)) open.set(id, (open.get(id) ?? "") || status);
  return open;
}

const archived = new Set(firstThatExists(ARCHIVES) ? rowsOf(firstThatExists(ARCHIVES)).keys() : []);

function recordExists(id) {
  if (!existsSync(RECORDS)) return false;
  return readdirSync(RECORDS, { recursive: true })
    .map((f) => basename(String(f)))
    .some((f) => f === `${id}.md` || f.startsWith(`${id}-`));
}

// A token shaped like a path this repository could hold: has a slash or ends in a file name.
const isPathy = (t) => /\//.test(t) || /\.[a-z]{1,5}$/i.test(t);
// Where triaged material ends up. Code and root READMEs exist in every repository and say
// nothing about what an entry became.
const LEDGERS = new Set([...POOLS, ...ARCHIVES]);
const isLedger = (p) => LEDGERS.has(p) || p === SPRINTS || p.startsWith(`${SPRINTS}/`);
const isDestination = (p) => {
  if (basename(p).toLowerCase() === "readme.md") return false;
  if (p.startsWith("specs/")) return true;
  if (statSync(p).isDirectory()) return false;
  if (!p.endsWith(".md")) return false;
  return p.startsWith("docs/") ? !p.startsWith(`${DISCOVERY}/`) : !p.includes("/");
};
// "ledger" is neither: the row's id beside it is the reference that counts.
function pathKind(token, entryDir) {
  const clean = token.replace(/#.*$/, "").replace(/\/+$/, "");
  if (!clean || isAbsolute(clean)) return "missing";
  const found = [normalize(clean), normalize(join(entryDir, clean))].filter((p) => !p.startsWith("..") && existsSync(p));
  if (!found.length) return "missing";
  if (found.some(isDestination) && !found.every(isLedger)) return "destination";
  return found.some(isLedger) ? "ledger" : "elsewhere";
}

// Every reference the Outcome cell makes: link targets first, then code spans and bare words.
function referencesIn(cell) {
  const refs = [];
  const links = [...cell.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
  refs.push(...links);
  const rest = cell.replace(/\[([^\]]*)\]\([^)]*\)/g, " $1 ");
  for (const raw of rest.split(/[\s,;`]+/)) {
    const t = raw.replace(/^[(*_]+|[)*_.:]+$/g, "");
    if (!t) continue;
    if (ID.test(t) || isPathy(t)) refs.push(t);
  }
  return [...new Set(refs)];
}

function outcomeOf(text) {
  for (const line of visibleLines(text)) {
    if (!line.startsWith("|")) continue;
    const cells = cellsOf(line);
    if (cells.length >= 2 && /^outcome$/i.test(unwrap(cells[0]))) return cells.slice(1).join(" | ");
  }
  return null;
}

if (!existsSync(DISCOVERY)) {
  console.log(`discovery-outcome-check: no ${DISCOVERY}/ - nothing to check`);
  process.exit(0);
}

const open = openRows();
const problems = [];
let checked = 0;

for (const topic of readdirSync(DISCOVERY).sort()) {
  const dir = join(DISCOVERY, topic);
  if (!statSync(dir).isDirectory()) continue;
  for (const file of readdirSync(dir).sort()) {
    const path = join(dir, file);
    if (!ENTRY_FILE.test(file)) {
      if (file.endsWith(".md") && !file.startsWith("_") && file.toLowerCase() !== "readme.md") {
        problems.push(`${path}: not named like an entry, so nothing checks its Outcome - rename it <YYYY-MM-DD>-<source>.md`);
      }
      continue;
    }
    checked++;
    const outcome = outcomeOf(read(path));
    if (outcome === null) {
      problems.push(`${path}: no Outcome field - add the header row and name the backlog row that triages this entry`);
      continue;
    }
    const value = unwrap(outcome);
    const refs = referencesIn(outcome);
    if (NOTHING.test(value) || /^<.*>$/.test(value) || refs.length === 0) {
      problems.push(
        `${path}: Outcome is "${value || "empty"}" - open a backlog row that triages it (keep and catalogue, delete, or ask) and name its id here`,
      );
      continue;
    }
    let live = 0;
    let ledgers = 0;
    const before = problems.length;
    const closedRows = [];
    for (const ref of refs) {
      if (ID.test(ref) && open.has(ref)) {
        if (open.get(ref) === "done") closedRows.push(ref);
        else live++;
      } else if (ID.test(ref) && archived.has(ref)) {
        closedRows.push(ref);
      } else if (ID.test(ref) && recordExists(ref)) {
        live++;
      } else if (isPathy(ref) && pathKind(ref, dirname(path)) === "destination") {
        live++;
      } else if (isPathy(ref) && pathKind(ref, dirname(path)) === "ledger") {
        ledgers++;
      } else if (isPathy(ref) && pathKind(ref, dirname(path)) === "elsewhere") {
        problems.push(`${path}: Outcome names "${ref}", which exists but is not an idea, intent, spec or record this entry could have become`);
      } else {
        problems.push(`${path}: Outcome names "${ref}", which is no backlog row, record or path in this repository`);
      }
    }
    if (ledgers && live === 0 && !closedRows.length && problems.length === before) {
      problems.push(`${path}: Outcome names a backlog file and no row in it - name the row's id`);
    }
    if (live === 0 && closedRows.length) {
      problems.push(
        `${path}: Outcome names only ${closedRows.join(", ")}, which closed - write what the triage decided (the idea, intent, spec or record it became), or delete the entry`,
      );
    }
  }
}

if (problems.length === 0) {
  console.log(`discovery-outcome-check: ${checked} entr${checked === 1 ? "y" : "ies"}, each routed to a backlog row or what it became`);
  process.exit(0);
}
for (const p of problems) console.log(`  ✗ ${p}`);
console.log(`discovery-outcome-check: ${problems.length} problem(s) across ${checked} entr${checked === 1 ? "y" : "ies"}`);
process.exit(block ? 1 : 0);
