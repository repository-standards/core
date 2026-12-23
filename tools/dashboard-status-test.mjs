#!/usr/bin/env node
// dashboard-status-test - drive the shipped dashboard generator over status cells written the
// way people actually write them.
//
// This parser can only fail quietly, and it did. Every status word was matched anchored at the
// first character of the raw cell, so `**done**: ...` - emphasis being how a human writes a
// status they mean - matched nothing and fell through to the `todo` default. The page then
// reported finished work as not started, in a layout that looked entirely healthy. Found on a
// real adopted repo where 16 of 17 rows read "agreed, not started" while the file said done.
//
// So the cases below assert the parse, not the render: the shapes that broke it, the two
// directions a cell naming two states can be read in, and the bare shapes that must not move.
// A decision record is held to the same rule, plus one: naming no status is shown as that.
//
// BUILDS holds what the build itself promises (specs/dashboard/spec.md): same input same bytes,
// absent sources absent, and what each flag does and does not let out.
//
// Usage: node tools/dashboard-status-test.mjs   # exit 1 on any failure
// Zone 1 tooling - never shipped.

import { execFileSync, spawnSync } from "node:child_process";
import { createDecipheriv, pbkdf2Sync } from "node:crypto";
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const GEN = join(process.cwd(), "standard/scripts/generate-dashboard/index.mjs");

// id, the status cell verbatim, the state it must parse to, why that is the right answer, and
// the row's type where it is not a plain task - open-question and idea rows carry their own
// vocabulary (ADR-046) and are deliberately outside the task counters.
const ROWS = [
  ["BARE-1", "done", "done", "the one shape that always worked, and must keep working"],
  ["BARE-2", "todo", "todo", "likewise"],
  ["BARE-3", "doing", "doing", "likewise"],
  ["EMPH-1", "**done**: 22/22 pass locally", "done", "emphasis is how a human writes a status they mean"],
  ["EMPH-2", "*done*", "done", "single asterisks are emphasis too"],
  ["EMPH-3", "`todo`", "todo", "and so are code ticks"],
  ["EMPH-4", "__blocked__ - waiting on review", "blocked", "underscores, and a note after the state"],
  ["EMPH-5", "   **done**", "done", "a cell can be indented; the anchor used to care"],
  ["PHRASE-1", "**done, scoped**: the note follows", "done", "the emphasis wraps a phrase, not just the word"],
  ["PHRASE-2", "**unblocked, todo**: it is now startable", "todo", "`unblocked` is not `blocked`, and `todo` is the only state named"],
  ["PHRASE-3", "**done, and the crop premise was half wrong**", "done", "`half` here qualifies `wrong`, not `done` - this row is finished"],
  ["PARTLY-1", "**partly done, one real gap found (2026-08-04)**. Checked live", "doing", "work remains, so it is neither done nor untouched"],
  ["PARTLY-2", "**mostly done**", "doing", "same qualifier family"],
  ["PARTLY-3", "nearly-done", "doing", "hyphenated, still not done"],
  ["TWO-1", "doing (site confirmed live 2026-08-09; listings submission still todo)", "doing", "the state is first, the parenthetical is commentary about a part of it"],
  ["TWO-2", "todo (downgraded from `doing` 2026-08-09, pending owner confirmation)", "todo", "the same shape pointing the other way - a last-word rule reads both backwards"],
  ["VOCAB-1", "**decided**: ADR-014 settled it", "decided", "the open-question vocabulary needs the same tolerance", "open-question"],
  ["VOCAB-2", "**exploring**", "exploring", "and so does the idea vocabulary", "idea"],
  ["FALL-1", "waiting on the owner", "todo", "an unrecognised lead still falls back, as it always did"],
  ["FALL-2", "", "todo", "and so does an empty cell"],
];

// Parsed out separately because they are not a status word: what the row says about who blocks
// it, when it last moved, and what is left of the cell once the state is taken off it.
const FIELDS = [
  ["BLOCK-1", "blocked:STD-2 (2026-08-01) - waiting on the schema", { status: "blocked", blockedBy: "STD-2", statusDate: "2026-08-01", statusNote: "waiting on the schema" }],
  ["BLOCK-2", "**blocked:STD-2**: waiting on the schema", { status: "blocked", blockedBy: "STD-2", statusNote: "waiting on the schema" }],
  ["NOTE-1", "**done**: 22/22 pass locally", { statusNote: "22/22 pass locally" }],
  ["NOTE-2", "done", { statusNote: "" }],
  // The qualifier is the reason the badge says `doing`, so dropping it would leave the page
  // unable to explain itself. A bare state has nothing to keep and keeps nothing.
  ["NOTE-3", "**partly done, one real gap found**. Checked live", { statusNote: "partly done, one real gap found. Checked live" }],
];

const row = (id, status, type = "task") => `| ${id} | ${type} | ${id} title | because | it is done | ${status} |`;

// A pipe that does not delimit a cell. Splitting the row on every `|` moved each cell after it
// one column right, so the status column read the DoD and the row fell through to `todo`.
// id, the row verbatim, the state it must parse to, the field holding the pipe and what it
// must contain.
const PIPES = [
  ["PIPE-1", "| PIPE-1 | task | Accept a \\| b in a title | because | it is done | done |", "done", "title", "a | b", "a GFM-escaped pipe is text, not a cell boundary"],
  ["PIPE-2", "| PIPE-2 | task | PIPE-2 title | because | `x | y` exits 0 | doing |", "doing", "dod", "x | y", "a pipe inside a code span is text too"],
  ["PIPE-3", "| PIPE-3 | task | PIPE-3 title | because | ``a `|` b`` and \\| | blocked |", "blocked", "dod", "and |", "a span closes only on a run of its own length, and an escape after it still holds"],
];

const BACKLOG = `# Backlog

## Epic: Parsing statuses the way they are written

| id | type | title | why | DoD | status |
|----|------|-------|-----|-----|--------|
${[...ROWS.map(([id, cell, , , type]) => row(id, cell, type)), ...FIELDS.map(([id, cell]) => row(id, cell)), ...PIPES.map(([, line]) => line)].join("\n")}
`;

// A record whose Status cell is emphasised is the same defect on another surface: page.js maps
// the value onto a colour by exact word and prints it as written.
const ADR = `# ADR-001: Something was decided

| | |
|---|---|
| **Status** | **Accepted - one gateway** |
| **Date** | 2026-08-09 |

## Context

It needed deciding.
`;

// id, the record's text above its Context, the status and date it must read as.
const RECORDS = [
  ["ADR-002", "", null, null, "no status anywhere - reported as Accepted, it would bind on nobody's say"],
  ["ADR-003", "| | |\n|---|---|\n| **Status** |  |\n| **Date** | 2026-08-10 |\n", null, "2026-08-10", "an empty cell names no status either"],
  ["ADR-004", "| | |\n|---|---|\n| **Status** | Proposed |\n", "Proposed", null, "a proposal is not in force"],
  ["ADR-005", "---\nstatus: Accepted\ndate: 2026-08-09\n---\n", "Accepted", "2026-08-09", "front matter, as MADR-style records write it"],
  ["ADR-006", "**Status:** Superseded by ADR-007\n", "Superseded by ADR-007", null, "a bold metadata line"],
  ["ADR-007", "## Status\n\nAccepted\n", "Accepted", null, "a Status section"],
];
const recordDoc = (id, head) => {
  const title = `# ${id}: ${id} title\n`;
  return `${head.startsWith("---") ? `${head}\n${title}` : `${title}\n${head}`}\n## Context\n\nIt needed deciding.\n`;
};

const repo = mkdtempSync(join(tmpdir(), "dashboard-status-test-"));
const out = join(repo, "out.html");
for (const [rel, body] of Object.entries({
  "backlog.md": BACKLOG,
  "docs/decision-records/ADR-001-something.md": ADR,
  ...Object.fromEntries(RECORDS.map(([id, head]) => [`docs/decision-records/${id}-x.md`, recordDoc(id, head)])),
})) {
  mkdirSync(dirname(join(repo, rel)), { recursive: true });
  writeFileSync(join(repo, rel), body);
}

let failures = 0;
const fail = (msg) => {
  failures++;
  console.log(`  FAIL  ${msg}`);
};

let data;
try {
  execFileSync("node", [GEN, repo, "--out", out], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const html = readFileSync(out, "utf8");
  data = JSON.parse(/<script type="application\/json" id="work-data">([\s\S]*?)<\/script>/.exec(html)[1].replace(/\\u003c/g, "<"));
} catch (e) {
  console.log(`dashboard-status-test: FAIL - the generator did not produce a page\n${e.stdout ?? ""}${e.stderr ?? e.message}`);
  rmSync(repo, { recursive: true, force: true });
  process.exit(1);
}

const byId = new Map(data.items.map((i) => [i.id, i]));

for (const [id, cell, want, why] of ROWS) {
  const got = byId.get(id);
  if (!got) fail(`${id} never reached the page at all`);
  else if (got.status !== want) fail(`${id} "${cell}" parsed as ${got.status}, expected ${want} - ${why}`);
  else console.log(`  ok    ${JSON.stringify(cell)} -> ${want}`);
}

for (const [id, cell, want] of FIELDS) {
  const got = byId.get(id);
  if (!got) {
    fail(`${id} never reached the page at all`);
    continue;
  }
  const wrong = Object.entries(want).filter(([k, v]) => (got[k] ?? "") !== v);
  if (wrong.length) fail(`${id} "${cell}" - ${wrong.map(([k, v]) => `${k} is ${JSON.stringify(got[k])}, expected ${JSON.stringify(v)}`).join("; ")}`);
  else console.log(`  ok    ${JSON.stringify(cell)} -> ${Object.keys(want).join(", ")}`);
}

for (const [id, , want, field, text, why] of PIPES) {
  const got = byId.get(id);
  if (!got) fail(`${id} never reached the page at all`);
  else if (got.status !== want) fail(`${id} parsed as ${got.status}, expected ${want} - ${why}`);
  else if (!String(got[field] ?? "").includes(text)) fail(`${id} ${field} is ${JSON.stringify(got[field])}, expected it to contain ${JSON.stringify(text)} - ${why}`);
  else console.log(`  ok    ${id} -> ${want}, ${field} keeps ${JSON.stringify(text)}`);
}

const adr = data.decisions.find((d) => d.id === "ADR-001");
if (!adr) fail("the decision record never reached the page");
else if (adr.status !== "Accepted - one gateway") fail(`the record's status is ${JSON.stringify(adr.status)}, expected "Accepted - one gateway" - emphasis is not part of the value`);
else console.log(`  ok    "**Accepted - one gateway**" -> ${JSON.stringify(adr.status)}`);

for (const [id, , status, date, why] of RECORDS) {
  const got = data.decisions.find((d) => d.id === id);
  if (!got) fail(`${id} never reached the page at all`);
  else if (got.status !== status || got.date !== date) fail(`${id} reads as ${JSON.stringify([got.status, got.date])}, expected ${JSON.stringify([status, date])} - ${why}`);
  else console.log(`  ok    ${id} -> ${JSON.stringify(status)} (${why})`);
}

// The counters are what a reader actually looks at, and they are the thing the bug corrupted:
// before the fix every emphasised row landed in `todo` and these four numbers were fiction.
// Counted from the rows above, task and bug only - the two vocabulary rows sit outside them.
const want = { done: 9, doing: 7, blocked: 4, todo: 6 };
for (const [k, v] of Object.entries(want)) {
  if (data.counts[k] !== v) fail(`counts.${k} is ${data.counts[k]}, expected ${v}`);
  else console.log(`  ok    counts.${k} = ${v}`);
}

rmSync(repo, { recursive: true, force: true });

/* ---------- what the build itself promises ---------- */

const PASSWORD = "fixture-password";
const POOL = "# Backlog\n\n## Epic: one\n\n| id | title | why | DoD | status | owner | assignee |\n|---|---|---|---|---|---|---|\n| ONE-1 | First | because | done | todo | Dev lead | Robin |\n";
const SPRINT = "# Sprint 1\n\n| | |\n|---|---|\n| **Status** | open |\n| **Owner** | Robin |\n";
const dirs = [];
const fixture = (files) => {
  const dir = mkdtempSync(join(tmpdir(), "dashboard-build-"));
  dirs.push(dir);
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), body);
  }
  return dir;
};
const run = (dir, flags = [], { gen = GEN, password } = {}) => {
  const page = join(mkdtempSync(join(tmpdir(), "dashboard-build-out-")), "index.html");
  dirs.push(dirname(page));
  const env = { ...process.env };
  delete env.DASHBOARD_PASSWORD;
  if (password) env.DASHBOARD_PASSWORD = password;
  const r = spawnSync("node", [gen, dir, "--out", page, ...flags], { encoding: "utf8", env });
  const html = r.status === 0 ? readFileSync(page, "utf8") : "";
  const raw = /id="work-data">([\s\S]*?)<\/script>/.exec(html)?.[1];
  return { ...r, html, data: raw && JSON.parse(raw), out: dirname(page) };
};
const same = (got, wanted, what) => {
  if (JSON.stringify(got) !== JSON.stringify(wanted)) throw new Error(`${what}: ${JSON.stringify(got)}, expected ${JSON.stringify(wanted)}`);
};
const sealed = (html) => {
  const b64 = (re) => Buffer.from(re.exec(html)[1], "base64");
  const vars = [...html.matchAll(/['"]([A-Za-z0-9+/]{16}|[A-Za-z0-9+/]{22}==)['"]/g)].map((m) => Buffer.from(m[1], "base64"));
  return { salt: vars.find((v) => v.length === 16), iv: vars.find((v) => v.length === 12), body: b64(/id="payload">([^<]*)</) };
};

const BUILDS = [
  ["the same input builds the same page, and writes nothing but the page and its sidecar", () => {
    const dir = fixture({ "backlog.md": POOL });
    const [a, b] = [run(dir), run(dir)];
    same([a.status, a.html === b.html], [0, true], "two builds");
    same(readdirSync(a.out).sort(), ["index.html", "state.json"], "outputs");
    same(readdirSync(dir), ["backlog.md"], "the repository afterwards");
    same(/<(?:link|img|script)[^>]+(?:href|src)=/.test(a.html), false, "a page that loads something");
  }],
  ["a locked page is reproducible, opens with its password, and names nothing", () => {
    const dir = fixture({ "backlog.md": POOL, "package.json": '{"name":"secret-name"}' });
    const [a, b] = [run(dir, ["--lock"], { password: PASSWORD }), run(dir, ["--lock"], { password: PASSWORD })];
    same([a.status, a.html === b.html], [0, true], "two locked builds");
    const { salt, iv, body } = sealed(a.html);
    const open = createDecipheriv("aes-256-gcm", pbkdf2Sync(PASSWORD, salt, 600_000, 32, "sha256"), iv);
    open.setAuthTag(body.subarray(-16));
    same(Buffer.concat([open.update(body.subarray(0, -16)), open.final()]).toString("utf8").includes("secret-name"), true, "the opened page");
    same([a.html.includes("secret-name"), /<title>(.*?)</.exec(a.html)[1]], [false, "Dashboard"], "the locked page");
    same(Object.keys(JSON.parse(readFileSync(join(a.out, "state.json"), "utf8"))), ["fingerprint", "built"], "the sidecar");
  }],
  ["new page code over the same data never reuses a salt and nonce", () => {
    const dir = fixture({ "backlog.md": POOL });
    const copy = fixture({});
    cpSync(dirname(GEN), copy, { recursive: true });
    const gen = join(copy, "index.mjs");
    const before = sealed(run(dir, ["--lock"], { gen, password: PASSWORD }).html);
    appendFileSync(join(copy, "src/page.css"), "\n.x { color: red }\n");
    const after = sealed(run(dir, ["--lock"], { gen, password: PASSWORD }).html);
    same([before.salt.equals(after.salt), before.iv.equals(after.iv)], [false, false], "reused");
  }],
  ["--lock without a usable password writes no page", () => {
    const dir = fixture({ "backlog.md": POOL });
    for (const password of [undefined, "short"]) {
      const r = run(dir, ["--lock"], { password });
      same([r.status !== 0, readdirSync(r.out)], [true, []], String(password));
    }
  }],
  ["an absent source is absent, an unreadable package.json is skipped, an empty repo is refused", () => {
    const r = run(fixture({ "backlog.md": POOL, "package.json": "{ not json" }));
    same([r.status, r.data?.sprints, r.data?.entries, r.data?.decisions], [0, [], [], []], "a backlog and nothing else");
    same(run(fixture({ "README.md": "# Nothing here\n" })).status, 1, "nothing to show");
  }],
  ["a spec naming a marker in code is not blocked by it, a question is", () => {
    const spec = "# Refunds\n\n**Status:** live\n\nThe `[NEEDS REVIEW]` marker. [NEEDS DECISION: who approves; owner: Owner] `[NEEDS INPUT: the rate]`\n";
    const r = run(fixture({ "specs/refunds/spec.md": spec }));
    same(r.data.specs[0].markers.map((m) => m.type), ["decision", "input"], "open markers");
  }],
  ["the archive is not read", () => {
    const r = run(fixture({ "backlog.md": POOL, "docs/backlog-archive.md": POOL.replaceAll("ONE-1", "OLD-1") }));
    same([r.data.items.map((i) => i.id), r.html.includes("OLD-1")], [["ONE-1"], false], "items");
  }],
  ["a switcher only with --registry, and a broken registry costs only the switcher", () => {
    const dir = fixture({ "backlog.md": POOL });
    const reg = fixture({
      "good.json": '{"stacks":[{"technology":"node","repo":"repository-standards/node"},{"technology":"broken"}]}',
      "bad.json": "{",
    });
    execFileSync("git", ["init", "-q", dir]);
    execFileSync("git", ["-C", dir, "config", "remote.origin.url", "https://github.com/repository-standards/node.git"]);
    same(run(dir).data.meta.switcher, null, "no flag");
    const { switcher } = run(dir, ["--registry", join(reg, "good.json")]).data.meta;
    same(switcher.map((s) => [s.repo, s.url, s.here]), [["repository-standards/core", "/dashboard/", false], ["repository-standards/node", "/node/dashboard/", true]], "listed");
    const bad = run(dir, ["--registry", join(reg, "bad.json")]);
    same([bad.status, bad.data.meta.switcher], [0, null], "malformed");
  }],
  ["owner reaches the item, and --anonymise takes the people out", () => {
    const dir = fixture({ "backlog.md": POOL, "docs/sprints/alpha/2026-01.md": SPRINT, "docs/discovery/refunds/README.md": "# Refunds\n", "docs/discovery/refunds/2026-01-05-call.md": `# Call\n\n## Notes\n\nOPENING ${"word ".repeat(80)}ROBIN-SAID-THIS\n` });
    const [open, anon] = [run(dir, ["--with-discovery"]), run(dir, ["--with-discovery", "--anonymise"])];
    same([open.data.items[0].owner, open.data.items[0].assignee, open.html.includes("ROBIN-SAID-THIS")], ["Dev lead", "Robin", true], "as written");
    same([anon.html.includes("Robin"), anon.html.includes("ROBIN-SAID-THIS")], [false, false], "anonymised");
    const plain = run(dir).html;
    same([plain.includes("OPENING"), plain.includes("ROBIN-SAID-THIS")], [true, false], "without --with-discovery, the excerpt only");
  }],
  // The runner cannot be driven from here, so the condition is evaluated as written.
  ["the shipped workflow publishes a private repository only when the page is locked", () => {
    const yml = readFileSync(join(process.cwd(), "standard/.github/workflows/dashboard.yml"), "utf8");
    const conditions = [...yml.matchAll(/^ {4}if: (.+)$/gm)].map((m) => m[1]);
    same(conditions.length, 1, "job conditions");
    const publishes = (visibility, locked) =>
      Function("github", "needs", `return ${conditions[0]}`)({ event: { repository: { visibility } } }, { build: { outputs: { locked } } });
    same([publishes("private", ""), publishes("private", "true"), publishes("public", "")], [false, true, true], "publishes");
  }],
];
try {
  for (const [name, check] of BUILDS) {
    try {
      check();
      console.log(`  ok    ${name}`);
    } catch (e) {
      fail(`${name} - ${e.message}`);
    }
  }
} finally {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
}

const total = ROWS.length + FIELDS.length + PIPES.length + 1 + RECORDS.length + Object.keys(want).length + BUILDS.length;
if (failures) {
  console.log(`\ndashboard-status-test: FAIL - ${failures} of ${total} checks`);
  process.exit(1);
}
console.log(`\ndashboard-status-test: OK - ${total} checks, a hand-written status is read as the state it names, and the build keeps its promises`);
