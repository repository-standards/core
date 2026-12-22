#!/usr/bin/env node
// Decision-record index guard (R5).
//
// Two decision-record streams (ADR technical / BDR business) each keep files on disk and a
// README table that indexes them by number. Nothing checked the two against each other:
// following adr-write/bdr-write's numbering step literally minted a second `BDR-004` (a
// duplicate id survived), and separately an Accepted `BDR-004` was missing from bdr/README.md's
// own index - both at self-verify drift 0. This guard closes that gap mechanically:
//
//   1. duplicate id       - two files, or two index rows, claim the same stream + number.
//   2. file, no index row - a record exists on disk that its README never lists.
//   3. index row, no file - a README row cites a file that is not there (renamed, reverted,
//                            or the row was added before the file was).
//   4. no reopening signal - a record still on the table, with no usable `## Revisit when`.
//   5. no confirmation     - an Accepted record with no usable `## Confirmation`.
//
// (4) exists because the section ships in both templates, is read by tooling, and was still
// skipped in half of this repo's own log - including records written the same week the gap
// was found, so it is not an artifact of old records predating the template. `discovery-digest`
// greps every record's signal against incoming material, which means a missing section does
// not fail loudly; it silently narrows that tripwire to whichever records happened to get one.
// Read for shape, not presence (standard ADR-048): an empty heading, or the template's own prompt text
// left in place, is a record with no signal wearing one. Only records that no longer bind
// (superseded, rejected) are exempt - there is nothing left to reopen. A `Proposed` record is
// not exempt: naming the signal is part of writing the record, not of accepting it.
//
// (5) is narrower on purpose (standard ADR-063): only a record that binds - `Accepted` - has to
// say how it is kept, because a `Proposed` one may not know yet. Both templates already ask for
// the section. Useful means an answer, and the templates name the honest one: "review only" or
// "nothing confirms this yet" passes. What fails is a missing or empty section, the template's
// prompt left in place, or a placeholder that defers the answer (`TBD`, `-`, `n/a`, `TODO`).
//
// (4) and (5) read a heading, and a log written in another language writes that heading in its
// own language (standard ADR-065). It declares that once, in the stream's own template, on the
// heading line: `## Kiedy zrewidować <!-- standard: Revisit when -->`. Every record in that
// folder is then read under the declared heading as well as the English one, and the template's
// own text under it counts as the prompt left in place. An undeclared translation is still a
// missing section: the check fails, it never passes for not finding what it reads.
//
// Layout-agnostic on purpose: it works against the shipped `adr/` + `bdr/` split (each with
// its own README, standard ADR-005) and against a flat `docs/decision-records/` with one README
// covering both prefixes (this repo's own layout - R5 requires the two streams, never a
// subfolder shape). Numbering is always per-prefix: `ADR-004` and `BDR-004` are not the same id.
//
// What this does NOT check: whether the record's *content* is any good, whether `Status` is
// accurate, or whether prose elsewhere still cites a superseded record (that is
// spec-reconcile's job when the citing prose sits in a spec). This only proves the index and
// the directory agree on what exists and what number it has.
//
// Usage:
//   node scripts/decision-records-check.mjs [--root <dir>]   # default: docs/decision-records
//   add --block to exit non-zero on a violation (default: warn, exit 0)
//
// No dependencies (Node built-ins only). Place at scripts/decision-records-check.mjs.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const block = args.includes("--block");
const rootIdx = args.indexOf("--root");
const ROOT = rootIdx >= 0 ? args[rootIdx + 1] : "docs/decision-records";

if (!existsSync(ROOT)) {
  // A brownfield repo often keeps its log somewhere else until the layout move; skipping in
  // silence there reads as a pass on records nobody looked at.
  const elsewhere = ["docs/ADR", "docs/adr", "docs/adrs", "docs/decisions", "doc/adr", "adr"].filter((d) => existsSync(d))
    .filter((d, i, all) => all.findIndex((o) => o.toLowerCase() === d.toLowerCase()) === i); // case-insensitive file systems
  if (rootIdx < 0 && elsewhere.length) {
    console.log(
      `decision-records-check: no ${ROOT}/, but ${elsewhere.join(", ")} ${elsewhere.length === 1 ? "looks" : "look"} like a decision log - nothing was checked; pass --root ${elsewhere[0]} to check it`,
    );
  } else console.log(`decision-records-check: no ${ROOT}/ - skipping (nothing recorded yet)`);
  process.exit(0);
}

// A record file: ADR-004-title.md / BDR-012-title.md. Never the template or the index itself.
const FILE_RE = /^(ADR|BDR)-(\d+)-.+\.md$/;

// Named like a record and still not matched above: `adr-001-db.md`, `ADR_001_db.md`, `ADR-001.md`,
// `001-db.md`. Every check below reads only matching names, so one of these is never read at all.
const RECORD_LIKE = /^(?:(?:adr|bdr)[-_ ]?\d+|\d+[-_ ]).*\.md$/i;
const strayIn = (dir) => readdirSync(dir).filter((e) => RECORD_LIKE.test(e) && !FILE_RE.test(e) && !statSync(join(dir, e)).isDirectory());

const filesIn = (dir) =>
  existsSync(dir)
    ? readdirSync(dir).filter((e) => !statSync(join(dir, e)).isDirectory() && FILE_RE.test(e))
    : [];

// Two shapes for a stream: the shipped adr/ + bdr/ split (one prefix per directory) or a flat
// directory carrying both (this repo's own layout). Detected, not configured - same pattern
// self-verify.mjs uses for manifest-vs-skeleton.
const adrDir = join(ROOT, "adr");
const bdrDir = join(ROOT, "bdr");
const streams =
  existsSync(adrDir) || existsSync(bdrDir)
    ? [
        ...(existsSync(adrDir) ? [{ dir: adrDir, prefixes: ["ADR"] }] : []),
        ...(existsSync(bdrDir) ? [{ dir: bdrDir, prefixes: ["BDR"] }] : []),
      ]
    : [{ dir: ROOT, prefixes: ["ADR", "BDR"] }];

// Index rows: the first table cell, either `[NNN](file.md)` (this repo's own convention) or a
// bare `NNN`. Placeholder rows (`| - | (none yet) | - |`) have no digit and are skipped for free.
//
// The link label may carry the stream prefix - `[ADR-001](ADR-001-title.md)` - because that is
// what an author writes when nothing shows them otherwise, and the shipped README templates
// ship only the placeholder row. Rejecting it produced the worst possible message: "has no row
// in README.md" about a record whose row was right there, one character off. The label is
// cosmetic either way; a linked row's identity always comes from the file it links to, so
// accepting the prefix cannot make a wrong row look right.
// A stated prefix is kept rather than discarded: in a flat layout it is the only thing that
// tells a bare `BDR-004` row from `ADR-004`, which the number alone cannot.
const ROW_LINKED = /^\[(?:(ADR|BDR)-)?(\d+)\]\(([^)]+)\)$/i;
const ROW_BARE = /^(?:(ADR|BDR)-)?(\d+)$/i;
const ROW_FORMS = "`[001](FILE.md)`, `[ADR-001](FILE.md)`, `001` or `ADR-001`";

// Rows inside an HTML comment or a fenced code block are examples, not index entries. Every
// other shipped template documents its own row shape that way (the backlog, the sprint file),
// and this index could not: a commented `| [002](ADR-002-example.md) | ... |` was read as a
// real row and reported as "indexed, missing from disk". So the one file whose format an
// author most needs shown was the one file that could not show it. Same left-to-right comment
// scan as sprint-guard.mjs, for the same reasons it documents: an open-and-close on one line
// must not swallow a real row, and a `-->` in prose must not resurrect an example block.
const rowsIn = (readmePath) => {
  if (!existsSync(readmePath)) return null; // distinct from "no rows" - reported separately
  const rows = [];
  let commented = false;
  let fenced = false;
  for (const raw of readFileSync(readmePath, "utf8").split("\n")) {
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
    if (fenced) continue;
    const line = visible.trim();
    if (!line.startsWith("|")) continue;
    const cells = line.split("|").map((c) => c.trim());
    if (cells[0] === "") cells.shift();
    const first = cells[0];
    if (!first) continue;
    const linked = ROW_LINKED.exec(first);
    const bare = linked ? null : ROW_BARE.exec(first);
    if (!linked && !bare) continue; // header, separator, prose row - not an index entry
    const m = linked ?? bare;
    rows.push({
      num: Number(m[2]),
      prefix: m[1] ? m[1].toUpperCase() : null,
      file: linked ? linked[3] : null,
      raw: line,
    });
  }
  return rows;
};

let problems = 0;
let checked = 0;
const dupFiles = [];
const dupRows = [];
const fileNoRow = [];
const rowNoFile = [];
const noSignal = [];
const noConfirmation = [];
const noStatus = [];
const misnamed = [];
const noSuccessor = [];

// A record that no longer binds has nothing to reopen. Anchored at the start of the status
// value: `Accepted (2026-07-22) - supersedes ADR-013` is an ACCEPTED record that supersedes
// another one, and a substring match would have exempted it for containing the word.
const EXEMPT_STATUS = /^\s*(superseded|rejected|deprecated|withdrawn)/i;
const SUPERSEDED = /^\s*superseded/i;
const SUCCESSOR = /superseded\s+by[^\n]*?(?:\b(?:ADR|BDR)-\d+|\]\([^)]+\))/i;
// The prompts shipped in adr/_template.md and bdr/_template.md - they differ, so both are
// listed. Left in place, either one is an unfilled section that looks filled to anything
// counting headings.
const TEMPLATE_PROMPTS = [
  "The concrete signal that would invalidate this decision",
  "The business signal that would reopen this",
];
// Both templates open the section with the same sentence.
const CONFIRMATION_PROMPTS = ["How compliance with this decision is verified in practice"];
// Anchored like EXEMPT_STATUS, after emphasis: `**Accepted - one gateway**` is Accepted.
const BINDING_STATUS = /^\s*accepted\b/i;
// The whole body, once emphasis and trailing punctuation are off, is one of these.
const PLACEHOLDER =
  /^(?:tbd|tbc|tba|todo|tk|n\/?a|-+|\.{3}|…|\?+|to be (?:decided|determined|defined|confirmed|added)|later|pending)$/i;

const isPlaceholder = (s) => PLACEHOLDER.test(s) || PLACEHOLDER.test(s.replace(/[.!:]+$/, ""));

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// A `##` section, or a `###` one where MADR nests it (`### Confirmation` under the outcome). A
// comment on the heading line is not part of the title: a record copied from a template that
// declares its heading carries the declaration along.
const sectionBody = (text, title, levels = "##") => {
  const heading = new RegExp(`^(${levels})\\s+${escapeRe(title)}\\s*(?:<!--.*?-->\\s*)?$`, "m").exec(text);
  if (!heading) return null;
  // Body runs to the next heading of the same or a higher level. HTML comments are guidance,
  // not content.
  const rest = text.slice(heading.index + heading[0].length);
  const next = new RegExp(`^#{1,${heading[1].length}}\\s`, "m").exec(rest);
  return (next ? rest.slice(0, next.index) : rest).replace(/<!--[\s\S]*?-->/g, "").trim();
};
const firstSection = (text, titles, levels) => {
  for (const title of titles) {
    const body = sectionBody(text, title, levels);
    if (body !== null) return body;
  }
  return null;
};
const unemphasised = (s) => s.replace(/[*_`]/g, "").trim();

// The headings a stream's templates declare for the two required sections, and the first line
// of each template's text under them - that stream's prompt. A template is `_template.md`, or
// `_template-<stream>.md` in a flat log carrying both streams.
const DECLARED = /^#{2,3}\s+(.+?)\s*<!--\s*standard:\s*(revisit when|confirmation)\s*-->\s*$/gim;
const localHeadings = (dir) => {
  const found = { revisit: [], confirmation: [], revisitPrompts: [], confirmationPrompts: [] };
  for (const name of readdirSync(dir).filter((e) => /^_template(?:-[\w-]+)?\.md$/i.test(e))) {
    const text = readFileSync(join(dir, name), "utf8");
    for (const [, title, section] of text.matchAll(DECLARED)) {
      const key = section.toLowerCase() === "revisit when" ? "revisit" : "confirmation";
      found[key].push(title);
      // Only a line of several words is distinctive enough to be read as a prompt.
      const first = (sectionBody(text, title, "###?") ?? "").split("\n").map((l) => l.trim()).find(Boolean);
      if (first && first.split(/\s+/).length >= 3) found[`${key}Prompts`].push(first);
    }
  }
  return found;
};
const named = (titles) => titles.map((t) => `\`## ${t}\``).join(" or ");

for (const { dir, prefixes } of streams) {
  for (const name of strayIn(dir)) misnamed.push({ dir, name });
  const readme = join(dir, "README.md");
  const rows = rowsIn(readme);
  if (rows === null) {
    console.error(`  ${dir}/ has records but no README.md to index them`);
    problems++;
    continue;
  }

  // files on disk, grouped by "prefix-number" so `ADR-004` and `BDR-004` never collide.
  const byKey = new Map(); // "ADR-4" -> [filename, ...]
  for (const name of filesIn(dir)) {
    const [, prefix, numStr] = FILE_RE.exec(name);
    if (!prefixes.includes(prefix)) continue; // adr/ directory holding a BDR file: not this stream's problem here
    const key = `${prefix}-${Number(numStr)}`;
    byKey.set(key, [...(byKey.get(key) ?? []), name]);
  }
  for (const [key, names] of byKey) {
    if (names.length > 1) dupFiles.push({ dir, key, names });
  }
  checked += byKey.size;

  // rows resolved to a key. A linked row's key comes from the linked filename (correct even
  // in flat mode); a bare row's key is guessed from whichever prefix has that number on disk.
  const rowKeys = new Map(); // key -> [row, ...]
  for (const row of rows) {
    let key;
    if (row.file) {
      const m = FILE_RE.exec(row.file.split("/").pop());
      key = m ? `${m[1]}-${Number(m[2])}` : `?-${row.num}`; // link doesn't even look like a record
    } else if (row.prefix && prefixes.includes(row.prefix)) {
      key = `${row.prefix}-${row.num}`;
    } else {
      const match = prefixes.find((p) => byKey.has(`${p}-${row.num}`));
      key = match ? `${match}-${row.num}` : `?-${row.num}`;
    }
    rowKeys.set(key, [...(rowKeys.get(key) ?? []), row]);
  }
  for (const [key, rs] of rowKeys) {
    if (rs.length > 1) dupRows.push({ dir, key, rows: rs });
  }

  for (const [key, names] of byKey) {
    if (!rowKeys.has(key)) fileNoRow.push({ dir, key, name: names[0] });
  }

  for (const [key, rs] of rowKeys) {
    if (byKey.has(key)) continue;
    for (const row of rs) rowNoFile.push({ dir, key, row });
  }

  const local = localHeadings(dir);
  const revisitTitles = ["Revisit when", ...local.revisit];
  const confirmationTitles = ["Confirmation", "Compliance", ...local.confirmation];
  const revisitPrompts = [...TEMPLATE_PROMPTS, ...local.revisitPrompts];
  const confirmationPrompts = [...CONFIRMATION_PROMPTS, ...local.confirmationPrompts];
  for (const names of byKey.values()) {
    for (const name of names) {
      const text = readFileSync(join(dir, name), "utf8");
      // The shipped templates put Status in a table; MADR-style records put it in front matter;
      // older logs write a bold metadata line or a `## Status` section.
      const status =
        /^\|\s*\*\*Status\*\*\s*\|([^|]*)\|/m.exec(text)?.[1] ??
        /^status:\s*["']?(.+?)["']?\s*$/m.exec(/^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? "")?.[1] ??
        /^[*_]{0,2}Status[*_]{0,2}\s*:\s*[*_]{0,2}\s*(.+?)\s*$/m.exec(text)?.[1] ??
        firstSection(text, ["Status"], "##")?.split("\n").find((l) => l.trim()) ??
        null;
      // Unreadable is reported, never read as "not accepted": that would skip the Confirmation
      // check on exactly the records nobody has looked at.
      if (status === null) noStatus.push({ dir, name });
      const plainStatus = unemphasised(status ?? "");
      if (SUPERSEDED.test(plainStatus) && !SUCCESSOR.test(plainStatus) && !SUCCESSOR.test(unemphasised(text))) noSuccessor.push({ dir, name });
      if (EXEMPT_STATUS.test(plainStatus)) continue;
      const signal = firstSection(text, revisitTitles, "##");
      if (signal === null) noSignal.push({ dir, name, why: `has no ${named(revisitTitles)} section` });
      else if (!signal) noSignal.push({ dir, name, why: "has an empty `## Revisit when` section" });
      else if (revisitPrompts.some((prompt) => signal.includes(prompt)))
        noSignal.push({ dir, name, why: "still carries the template's prompt text under `## Revisit when`" });
      else if (isPlaceholder(unemphasised(signal)))
        noSignal.push({ dir, name, why: `answers \`## Revisit when\` with the placeholder "${unemphasised(signal)}"` });

      if (!BINDING_STATUS.test(unemphasised(status ?? ""))) continue;
      // `Compliance` is the same section under the name some MADR-derived logs use.
      const confirmation = firstSection(text, confirmationTitles, "###?");
      const answer = unemphasised(confirmation ?? "");
      if (confirmation === null)
        noConfirmation.push({ dir, name, why: `has no ${named(["Confirmation", ...local.confirmation])} section` });
      else if (!answer) noConfirmation.push({ dir, name, why: "has an empty `## Confirmation` section" });
      else if (confirmationPrompts.some((prompt) => confirmation.includes(prompt)))
        noConfirmation.push({ dir, name, why: "still carries the template's prompt text under `## Confirmation`" });
      else if (isPlaceholder(answer))
        noConfirmation.push({ dir, name, why: `answers \`## Confirmation\` with the placeholder "${answer}"` });
    }
  }
}

if (misnamed.length) {
  console.error("\ndecision-records-check: record file whose name no check reads:");
  for (const { dir, name } of misnamed) console.error(`  - ${dir}/${name}`);
  console.error("    (name it ADR-001-short-title.md or BDR-001-short-title.md, capitals and hyphens included)");
}
if (noSuccessor.length) {
  console.error("\ndecision-records-check: superseded record that does not say by what:");
  for (const { dir, name } of noSuccessor) console.error(`  - ${dir}/${name}`);
  console.error("    (write the status as `Superseded by ADR-012`. Superseded records skip the content checks, so the word alone is not enough)");
}
if (dupFiles.length) {
  console.error("\ndecision-records-check: duplicate id - more than one file claims the same number:");
  for (const { dir, key, names } of dupFiles) console.error(`  - ${dir}/: ${key} -> ${names.join(", ")}`);
}
if (dupRows.length) {
  console.error("\ndecision-records-check: duplicate id - more than one README row claims the same number:");
  for (const { dir, key, rows } of dupRows) {
    for (const row of rows) console.error(`  - ${dir}/README.md (${key}): ${row.raw}`);
  }
}
if (fileNoRow.length) {
  console.error("\ndecision-records-check: on disk, missing from the index:");
  for (const { dir, name } of fileNoRow) console.error(`  - ${dir}/${name} has no row in ${dir}/README.md`);
  console.error(`    (a row is recognised by its first cell: ${ROW_FORMS} - any other form is invisible here, so check the row you wrote before writing another)`);
}
if (rowNoFile.length) {
  console.error("\ndecision-records-check: indexed, missing from disk:");
  for (const { dir, key, row } of rowNoFile) console.error(`  - ${dir}/README.md cites ${key} but no such file exists there: ${row.raw}`);
}

if (noSignal.length) {
  console.error("\ndecision-records-check: record with no reopening signal:");
  for (const { dir, name, why } of noSignal) console.error(`  - ${dir}/${name} ${why}`);
  console.error(
    "    (name the concrete signal that would reopen the decision - a threshold, a lifted constraint, a vendor change.",
  );
  console.error(
    "     Where a decision is structural and genuinely has no such signal, say that in the section: an honest 'nothing",
  );
  console.error(
    "     reopens this except X' is a real answer, an invented threshold is not. Superseded and rejected records are exempt.",
  );
  console.error(
    "     A log that writes the section under a heading in its own language declares it once, on that heading in the folder's",
  );
  console.error("     _template.md: `## <your heading> <!-- standard: Revisit when -->`.)");
}

if (noConfirmation.length) {
  console.error("\ndecision-records-check: accepted record that does not say how it is kept:");
  for (const { dir, name, why } of noConfirmation) console.error(`  - ${dir}/${name} ${why}`);
  console.error(
    "    (name what verifies compliance - a guard, a test, a CI check, a review step, the spec it changes. Where nothing",
  );
  console.error(
    "     does yet, say so plainly: 'review only' or 'nothing confirms this yet' is a real answer, a placeholder is not.",
  );
  console.error("     Only Accepted records are checked. A heading in the log's own language is declared on that heading in the");
  console.error("     folder's _template.md: `## <your heading> <!-- standard: Confirmation -->`.)");
}

if (noStatus.length) {
  console.error("\ndecision-records-check: record whose status cannot be read:");
  for (const { dir, name } of noStatus) console.error(`  - ${dir}/${name}`);
  console.error(
    "    (write it as `| **Status** | Accepted |`, `status: accepted` in front matter, `**Status:** Accepted` or a `## Status` section.",
  );
  console.error("     Until it is readable the checks that depend on it - Confirmation on accepted records - cannot run.)");
}

problems += misnamed.length + noSuccessor.length + noStatus.length + dupFiles.length + dupRows.length + fileNoRow.length + rowNoFile.length + noSignal.length + noConfirmation.length;

if (!problems) {
  console.log(`decision-records-check: OK (${checked} record(s), index and directory agree)`);
  process.exit(0);
}

console.error(`\ndecision-records-check: ${problems} problem(s). Number gapless, never reused (adr-write/bdr-write); the directory is the source of truth, not a remembered count.`);
process.exit(block ? 1 : 0);
