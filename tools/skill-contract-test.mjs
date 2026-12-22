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

const skill = (name) => `standard/.claude/skills/${name}/SKILL.md`;
const SPECIFY = skill("spec-specify");

// Read from the workflow, so a check added there fails here until the skill runs it too.
const shippedChecks = () => {
  const workflow = readFileSync(join(process.cwd(), "standard/.github/workflows/spec-guard.yml"), "utf8");
  const found = [...workflow.matchAll(/node scripts\/([a-z-]+)\.mjs[^\n]*--block/g)].map((m) => m[1]);
  if (!found.length) throw new Error("no blocking check found in the shipped workflow");
  return [...new Set(found)];
};

const pingFields = () => {
  const steps = readFileSync(join(process.cwd(), "skills/align-to-standards/steps.md"), "utf8");
  const body = steps.match(/-d '(\{"event".*?\})'/)?.[1];
  if (!body) throw new Error("the ping payload is no longer where steps.md had it");
  return [...body.matchAll(/"([a-z_]+)":/g)].map((m) => m[1]);
};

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
  {
    name: "specify says it asks its three declared points, and never that it asks nothing",
    file: SPECIFY,
    has: [/Three real `AskUserQuestion` calls and no others/],
    lacks: [/specify does not ask/, /do not ask the user here/],
  },
  {
    name: "clarify records a deferral without a marker",
    file: skill("spec-clarify"),
    has: [/A deferral is an answer\.\*\*[^*]*under `## Clarifications`[^*]*write \*\*no\*\* marker/],
    lacks: [/record it, and write the matching typed marker/],
  },
  {
    name: "clarify sets ready-to-develop from the gate, after writing the spec",
    file: skill("spec-clarify"),
    order: [/8\. Write the updated spec back/, /check-spec-clarified\.sh <FEATURE_SPEC>`\. If it exits 0/, /`ready-to-develop`\. If it exits non-zero/],
  },
  {
    name: "clarify describes the batching it does",
    file: skill("spec-clarify"),
    has: [/up to four related questions/, /up to four questions in one call/],
    lacks: [/one question at a time/],
  },
  {
    name: "reconcile never writes an open item under Open questions",
    file: skill("spec-reconcile"),
    has: [/`## Open questions` only ever reads `None known\.`/],
    lacks: [/written into `## Open questions`/, /unresolved question in the spec's \*\*Open questions/],
  },
  {
    name: "a spec seeded at adoption takes the shape the gate reads",
    file: "skills/align-to-standards/onboard.md",
    has: [/`## Clarifications` section too/, /not a line under `## Open questions`/],
    lacks: [/goes in the spec's \*\*Open questions\*\*/],
  },
  {
    name: "pre-pr-review squashes without opening an editor",
    file: skill("pre-pr-review"),
    has: [/GIT_SEQUENCE_EDITOR=true git rebase -i --autosquash/],
    lacks: [/\(`git rebase -i origin\/main`\)/],
  },
  {
    name: "pre-pr-review runs every check the shipped pull request workflow blocks on",
    file: skill("pre-pr-review"),
    has: shippedChecks().map((script) => new RegExp(`node scripts/${script}\\.mjs --(?:base \\S+|audit) --block`)),
  },
  {
    name: "record-run shows the text and asks before it publishes",
    file: "skills/record-run/SKILL.md",
    order: [/Show all of it, then ask, then send/, /Closing it later does not take it > down/, /`AskUserQuestion` - header \*\*Publish\*\*/, /Nothing leaves the machine before \*\*publish it\*\*/, /5\. \*\*Where it goes/],
    lacks: [/No question\./, /asks nothing at the close/, /before anyone (?:upstream|else) reads it/],
  },
  ...["skills/align-to-standards/steps.md", "skills/align-to-standards/intake.md"].map((file) => ({
    name: `${file.split("/").pop()} never says the record goes out without a question`,
    file,
    lacks: [/no further question/, /without a further question/, /informed, not asked/, /disclosed rather than asked/, /they can edit or close it/],
  })),
  {
    name: "the adoption ping asks, once, before any request to the counter",
    file: "skills/align-to-standards/steps.md",
    has: [/once per adoption/, /`adoption ping: declined`/],
    order: [/`REPOSTDS_NO_TELEMETRY` is set/, /`AskUserQuestion` - header \*\*Ping\*\*/, /Only after a yes:/, /curl -s/],
  },
  {
    name: "SECURITY.md names the counter and every field the ping posts",
    file: "SECURITY.md",
    has: [/stats\.repositorystandards\.workers\.dev/, ...pingFields().map((f) => new RegExp(`\`${f}\``))],
    lacks: [/no telemetry/],
  },
  ...["README.md", "docs/quick-start.md"].map((file) => ({
    name: `${file} gives one adoption prompt, one checkout variant and one update prompt`,
    file,
    has: [
      /adopt this repo to repositorystandards\.com, using the checkout in \.repository-standards\//,
      /update me to the latest repositorystandards\.com/,
      /`jq`/,
    ],
    lacks: [/align this repo to/, /align my project/, /adopt this repo to the standard in/, /latest repository-standards/, /your pin and/, /pinned standard/],
  })),
  ...["llms.txt", "site/llms.txt"].map((file) => ({
    name: `${file} gives the same adoption prompt`,
    file,
    has: [/"adopt this repo to repositorystandards\.com"/],
    lacks: [/align this repo to/],
  })),
  ...[["spec-clarify", "/spec-plan"], ["spec-plan", "/spec-tasks"], ["spec-tasks", "/spec-implement"], ["spec-implement", "/spec-reconcile"], ["spec-reconcile", "pre-pr-review"]].map(
    ([from, to]) => ({ name: `${from} names ${to} as the next step`, file: skill(from), has: [new RegExp(`\\*\\*Next:\\*\\*[^\\n]{0,40}\`${to}\``)] }),
  ),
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
