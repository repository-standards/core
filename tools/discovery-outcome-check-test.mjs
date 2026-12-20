#!/usr/bin/env node
// discovery-outcome-check-test - drive the shipped guard over fixture repositories.
//
// The guard prints only when it refuses, so a broken one is silent. Each refusal gets a fixture
// that must fail, and each legitimate route gets one that must pass: a guard that blocks a
// correctly triaged entry is as broken as one that lets `none yet` through.
//
// Usage: node tools/discovery-outcome-check-test.mjs   # exit 1 on any failure
// Zone 1 tooling - never shipped.

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const GUARD = join(process.cwd(), "standard/scripts/discovery-outcome-check.mjs");

const entry = (outcome) =>
  `# Kickoff\n\n<!-- | **Outcome** | \`none yet\` | -->\n\n| | |\n| --- | --- |\n| **Kind** | \`meeting\` |\n${
    outcome === undefined ? "" : `| **Outcome** | ${outcome} |\n`
  }\n## What was said\n\n- **Dana:** refunds are T+3\n`;

const pool = (rows) =>
  `# Backlog\n\n| id | title | source | status |\n|---|---|---|---|\n${rows
    .map((r) => `| ${r.id} | Triage the dossier | discovery: docs/discovery/refunds | ${r.status ?? "todo"} |`)
    .join("\n")}\n`;

const archive = (ids) =>
  `# Backlog archive\n\n| id | title | status | where |\n|---|---|---|---|\n${ids
    .map((id) => `| ${id} | Triage | done | docs/ideas/refund-speed.md |`)
    .join("\n")}\n`;

const ENTRY = "docs/discovery/refunds/2026-12-01-kickoff.md";

const run = (files) => {
  const dir = mkdtempSync(join(tmpdir(), "discovery-outcome-"));
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(join(dir, rel, ".."), { recursive: true });
    writeFileSync(join(dir, rel), body);
  }
  const r = spawnSync(process.execPath, [GUARD, "--block"], { cwd: dir, encoding: "utf8" });
  rmSync(dir, { recursive: true, force: true });
  return { code: r.status, out: r.stdout + r.stderr };
};

const cases = [
  ["no docs/discovery skips", { "README.md": "# x\n" }, 0],
  ["none yet fails", { [ENTRY]: entry("`none yet`"), "docs/backlog.md": pool([]) }, 1, /none yet/],
  ["missing Outcome fails", { [ENTRY]: entry(undefined) }, 1, /no Outcome field/],
  ["open triage row passes", { [ENTRY]: entry("`DISC-refunds`"), "docs/backlog.md": pool([{ id: "DISC-refunds" }]) }, 0],
  ["blocked triage row passes", { [ENTRY]: entry("`DISC-refunds`"), "backlog.md": pool([{ id: "DISC-refunds", status: "blocked:owner" }]) }, 0],
  ["row in a sprint passes", { [ENTRY]: entry("`DISC-refunds`"), "docs/backlog.md": pool([]), "docs/sprints/2026-12.md": pool([{ id: "DISC-refunds", status: "doing" }]) }, 0],
  ["dangling id fails", { [ENTRY]: entry("`DISC-refunds`"), "docs/backlog.md": pool([]) }, 1, /no backlog row/],
  ["archived row only fails", { [ENTRY]: entry("`DISC-refunds`"), "docs/backlog.md": pool([]), "docs/backlog-archive.md": archive(["DISC-refunds"]) }, 1, /closed/],
  ["done row only fails", { [ENTRY]: entry("`DISC-refunds`"), "docs/backlog.md": pool([{ id: "DISC-refunds", status: "done" }]) }, 1, /closed/],
  ["idea path passes", { [ENTRY]: entry("[`refund-speed`](../../ideas/refund-speed.md)"), "docs/ideas/refund-speed.md": "# idea\n" }, 0],
  ["missing idea path fails", { [ENTRY]: entry("`docs/ideas/refund-speed.md`") }, 1, /no backlog row, record or path/],
  ["record id passes", { [ENTRY]: entry("`ADR-012`"), "docs/decision-records/ADR-012-refunds.md": "# ADR-012\n" }, 0],
  ["record id in the adr/ stream passes", { [ENTRY]: entry("`ADR-037`"), "docs/decision-records/adr/ADR-037-refunds.md": "# ADR-037\n" }, 0],
  ["bare record id in the bdr/ stream passes", { [ENTRY]: entry("BDR-001"), "docs/decision-records/bdr/BDR-001-charge-per-seat.md": "# BDR-001\n" }, 0],
  ["linked record id in a stream passes", { [ENTRY]: entry("[ADR-037](../../decision-records/adr/ADR-037-refunds.md)"), "docs/decision-records/adr/ADR-037-refunds.md": "#\n" }, 0],
  ["spec dir passes", { [ENTRY]: entry("`specs/refunds`"), "specs/refunds/spec.md": "# spec\n" }, 0],
  ["closed row plus its target passes", { [ENTRY]: entry("`DISC-refunds` -> `ADR-012`"), "docs/backlog-archive.md": archive(["DISC-refunds"]), "docs/decision-records/ADR-012-x.md": "#\n" }, 0],
  ["template placeholder fails", { [ENTRY]: entry("`<DISC-topic>`") }, 1, /Outcome is/],
];

let failed = 0;
for (const [name, files, want, pattern] of cases) {
  const { code, out } = run(files);
  const ok = code === want && (!pattern || pattern.test(out));
  if (!ok) {
    failed++;
    console.log(`✗ ${name}: exit ${code}, wanted ${want}\n${out}`);
  } else console.log(`✓ ${name}`);
}
console.log(failed ? `\n${failed} case(s) failed` : `\nall ${cases.length} cases pass`);
process.exit(failed ? 1 : 0);
