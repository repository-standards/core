#!/usr/bin/env node
// skill-contract-test - hold the skill prose to the promises other files rely on.
//
// A skill is instructions, so a sentence is its implementation: "update the spec in place"
// next to an unconditional template copy lost a written spec with every script in the repo
// green. Each case names one sentence that must be there, or one that must not come back.
//
// Usage: node tools/skill-contract-test.mjs   # exit 1 on any failure
// Zone 1 tooling - never shipped.

import { readFileSync } from "node:fs";
import { join } from "node:path";

const flat = (path) => readFileSync(join(process.cwd(), path), "utf8").replace(/\s+/g, " ");

const SPECIFY = "standard/.claude/skills/spec-specify/SKILL.md";

const CASES = [
  {
    name: "specify stops on a matched capability and hands it to spec-update",
    file: SPECIFY,
    has: [/already owns this behaviour\*\* -> \*\*stop here\.\*\*/, /continue with `\/spec-update`/],
    lacks: [/update that spec in place/, /update the existing spec in place/],
  },
  {
    name: "specify never copies the template over a spec.md that exists",
    file: SPECIFY,
    has: [/`SPECIFY_FEATURE_DIRECTORY\/spec\.md` already exists, stop\*\*/, /`cp -n`/],
    order: [/spec\.md` already exists, stop/, /- Copy `specs\/capability-spec\.template\.md`/],
  },
];

let failures = 0;
for (const c of CASES) {
  const text = flat(c.file);
  const wrong = [
    ...(c.has ?? []).filter((re) => !re.test(text)).map((re) => `missing ${re}`),
    ...(c.lacks ?? []).filter((re) => re.test(text)).map((re) => `still says ${re}`),
  ];
  if (c.order) {
    const at = c.order.map((re) => text.search(re));
    if (at.some((n, i) => n < 0 || (i > 0 && n <= at[i - 1]))) wrong.push(`out of order: ${c.order.join(" then ")}`);
  }
  if (wrong.length) {
    failures++;
    console.error(`  FAIL ${c.name} (${c.file})\n       ${wrong.join("\n       ")}`);
  } else {
    console.log(`  ok   ${c.name}`);
  }
}

if (failures) {
  console.error(`\nskill-contract-test: FAIL - ${failures} of ${CASES.length} cases`);
  process.exit(1);
}
console.log(`\nskill-contract-test: OK - ${CASES.length} cases`);
