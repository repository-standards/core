#!/usr/bin/env node
// dashboard-needs-review-test - drive the shipped dashboard generator over fixture repos and
// read the Needs review list it embedded. The list comes from self-verify's own scan (run with
// --needs-review), so these cases prove the page and the verdict agree, that an empty list is
// stated rather than hidden, and that a scan which could not run is never shown as "nothing
// waits".
//
// Usage: node tools/dashboard-needs-review-test.mjs   # exit 1 on any failure
// Zone 1 tooling - never shipped.

import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SCRIPTS = join(process.cwd(), "standard/scripts");
const GEN = join(SCRIPTS, "generate-dashboard/index.mjs");
const SELF_VERIFY = join(SCRIPTS, "self-verify.mjs");

const BACKLOG =
  "# Backlog\n\n## Epic: review\n\n| id | type | title | why | DoD | status |\n|---|---|---|---|---|---|\n" +
  "| ROLES-1 | task | Check the roster | drafted | read | todo |\n| SPEC-2 | task | Check the booking spec | drafted | read | todo |\n";

const marked = (title, body) => `# ${title}\n\n${body}\n\nThe rest of the file.\n`;

const ROSTER = marked("Roles", "> [NEEDS REVIEW] drafted by the adoption run from the route table.\n> Backlog: ROLES-1.");
const SPEC = marked("Booking", "> [NEEDS REVIEW] scope suggested by the agent; the owner verifies it\n> later. Backlog:\n> SPEC-2.");
const UNNAMED = marked("Architecture", "> [NEEDS REVIEW] nothing written here yet.");
const FENCED = marked("ADR-001: the marker", "An example of the marker:\n\n```\n> [NEEDS REVIEW] drafted by someone. Backlog: ROLES-1.\n```");

const fixture = (files) => {
  const dir = mkdtempSync(join(tmpdir(), "dashboard-review-"));
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(join(dir, rel, ".."), { recursive: true });
    writeFileSync(join(dir, rel), body);
  }
  return dir;
};

const payload = (out) => {
  const raw = readFileSync(out, "utf8").match(/<script type="application\/json" id="work-data">([\s\S]*?)<\/script>/);
  if (!raw) throw new Error("built page carries no work-data payload");
  return JSON.parse(raw[1].replace(/\\u003c/g, "<"));
};

// gen: which generator to run - the shipped one, or a copy placed where no self-verify sits
// beside it.
const build = (files, gen = GEN) => {
  const dir = fixture(files);
  const out = join(dir, "out/index.html");
  try {
    const r = spawnSync("node", [gen, dir, "--out", out], { encoding: "utf8" });
    if ((r.status ?? 1) !== 0) throw new Error(`generator exited ${r.status}: ${r.stderr ?? ""}`);
    const D = payload(out);
    const scan = spawnSync("node", [SELF_VERIFY, "--needs-review"], { cwd: dir, encoding: "utf8" });
    D.scan = scan.status === 0 ? JSON.parse(scan.stdout) : null;
    return D;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

const paths = (D) => (D.needsReview || []).map((e) => e.path).sort().join(", ");

const CASES = [
  {
    name: "each marked file is listed with its title and the backlog row it names",
    files: { "docs/backlog.md": BACKLOG, "docs/roles.md": ROSTER, "specs/booking/spec.md": SPEC },
    assert: (D) => {
      if (paths(D) !== "docs/roles.md, specs/booking/spec.md") return `listed ${paths(D)}`;
      const spec = D.needsReview.find((e) => e.path === "specs/booking/spec.md");
      if (spec.title !== "Booking") return `title was ${JSON.stringify(spec.title)}`;
      // The id wraps across quoted lines, which a repo that wraps prose at a column writes.
      if (spec.markers[0]?.backlog !== "SPEC-2") return `backlog was ${JSON.stringify(spec.markers)}`;
      return D.counts.needsReview === 2 || `count was ${D.counts.needsReview}`;
    },
  },
  {
    name: "the page lists exactly what self-verify's scan reports",
    files: { "docs/backlog.md": BACKLOG, "docs/roles.md": ROSTER, "specs/booking/spec.md": SPEC, "docs/ARCHITECTURE.md": UNNAMED },
    assert: (D) => {
      if (!D.scan?.counted) return `self-verify --needs-review gave ${JSON.stringify(D.scan)}`;
      const scanned = D.scan.entries.map((e) => e.path).sort().join(", ");
      return scanned === paths(D) || `page listed ${paths(D)}, self-verify ${scanned}`;
    },
  },
  {
    name: "a marker naming no backlog row is still listed, with no row",
    files: { "docs/backlog.md": BACKLOG, "docs/ARCHITECTURE.md": UNNAMED },
    assert: (D) => {
      const e = D.needsReview?.[0];
      if (!e || e.path !== "docs/ARCHITECTURE.md") return `listed ${paths(D)}`;
      return e.markers[0]?.backlog === null || `backlog was ${JSON.stringify(e.markers[0]?.backlog)}`;
    },
  },
  {
    name: "a marker quoted inside a fenced block is an example, not a file awaiting review",
    files: { "docs/backlog.md": BACKLOG, "docs/decision-records/ADR-001-the-marker.md": FENCED },
    assert: (D) => (Array.isArray(D.needsReview) && D.needsReview.length === 0) || `listed ${paths(D)}`,
  },
  {
    name: "nothing marked is an empty list, not an absent one",
    files: { "docs/backlog.md": BACKLOG, "docs/roles.md": "# Roles\n\nFilled in.\n" },
    assert: (D) => {
      if (!Array.isArray(D.needsReview) || D.needsReview.length) return `needsReview was ${JSON.stringify(D.needsReview)}`;
      return D.counts.needsReview === 0 || `count was ${D.counts.needsReview}`;
    },
  },
  {
    name: "a scan that could not run is null, never an empty list",
    files: { "docs/backlog.md": BACKLOG, "docs/roles.md": ROSTER },
    gen: () => {
      // The generator alone, with no self-verify beside it to ask.
      const dir = mkdtempSync(join(tmpdir(), "dashboard-review-gen-"));
      cpSync(join(SCRIPTS, "generate-dashboard"), join(dir, "scripts/generate-dashboard"), { recursive: true });
      return { gen: join(dir, "scripts/generate-dashboard/index.mjs"), cleanup: () => rmSync(dir, { recursive: true, force: true }) };
    },
    assert: (D) => (D.needsReview === null && D.counts.needsReview === null) || `needsReview was ${JSON.stringify(D.needsReview)}`,
  },
];

let failures = 0;
for (const c of CASES) {
  let problem;
  const alt = c.gen?.();
  try {
    const verdict = c.assert(build(c.files, alt?.gen));
    problem = verdict === true ? null : verdict;
  } catch (e) {
    problem = e.message;
  } finally {
    alt?.cleanup();
  }
  if (problem) {
    failures++;
    console.error(`  FAIL ${c.name}\n       ${problem}`);
  } else {
    console.log(`  ok    ${c.name}`);
  }
}
if (failures) {
  console.error(`\ndashboard-needs-review-test: FAIL - ${failures} of ${CASES.length} cases`);
  process.exit(1);
}
console.log(`\ndashboard-needs-review-test: OK - ${CASES.length} cases, the page lists what self-verify counts and says so when the list is empty or was not taken`);
