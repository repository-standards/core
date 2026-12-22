#!/usr/bin/env node
// clarify-gate-test - drive the shipped clarify gate over real spec files.
//
// The gate decides whether a spec may reach plan, tasks and the tracker, which makes it
// the one guard whose false PASS costs the most: everything downstream believes the spec
// is settled. It had no test at all, and it has failed open three times - open items
// recorded as a numbered list instead of brackets, markers translated with the rest of a
// spec written in another language, and the template's own `## Open questions` section
// carrying live content the gate never read.
//
// So the cases here are mostly the fail-open direction: a spec that is not ready must not
// pass. The other half matters too and is cheaper to forget - ordinary markdown (links,
// checkboxes, footnotes) must not be mistaken for an open marker, or the gate becomes the
// thing people route around.
//
// Usage: node tools/clarify-gate-test.mjs   # exit 1 on any failure
// Zone 1 tooling - never shipped.

import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const GATE = join(process.cwd(), "standard/scripts/spec/check-spec-clarified.sh");
const TEMPLATE = join(process.cwd(), "standard/specs/capability-spec.template.md");
const SPEC_ENGINE_DIR = join(process.cwd(), "standard/scripts/spec");

// The shipped template's own `## Open questions` section, read rather than restated - a
// copy here would pass while the template it stands for had drifted.
const templateOpenQuestions = () => {
  const body = readFileSync(TEMPLATE, "utf8");
  const at = body.indexOf("## Open questions");
  if (at < 0) throw new Error(`${TEMPLATE} has no '## Open questions' section to test against`);
  return body.slice(at);
};

const CLARIFIED = `## Clarifications

### Session 2026-08-04

- Q: which currency does a refund settle in? -> A: the currency of the capture.
`;

// The shape a spec has when the gate should pass it: the clarify record, and an open
// questions section that says there are none.
const clean = (body = "") => `# Payments

${CLARIFIED}
## Requirements

- The system MUST capture within 7 days.
${body}
## Open questions

None known.
`;

const gate = (file) => {
  const r = spawnSync("bash", [GATE, file], { encoding: "utf8" });
  return { code: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
};

const run = (body) => {
  const dir = mkdtempSync(join(tmpdir(), "clarify-gate-test-"));
  const file = join(dir, "spec.md");
  writeFileSync(file, body);
  const result = gate(file);
  rmSync(dir, { recursive: true, force: true });
  return result;
};

// fails = the gate must refuse the spec (exit 1). says = a fragment of the reason, so a
// case cannot pass by failing for an unrelated reason.
const CASES = [
  {
    name: "a settled spec passes",
    fails: false,
    says: "PASS",
    body: clean(),
  },
  {
    name: "no Clarifications section fails, and says the heading is not translatable",
    fails: true,
    says: "SYNTAX",
    body: "# Payments\n\n## Requirements\n\n- The system MUST capture.\n\n## Open questions\n\nNone known.\n",
  },
  {
    name: "an open marker of the family fails",
    fails: true,
    says: "open [NEEDS ...] marker",
    body: clean("- [NEEDS DECISION: refund window; owner: business]\n"),
  },
  {
    name: "the family written as a numbered list instead of brackets fails",
    fails: true,
    says: "instead of the required [NEEDS ...] bracket form",
    body: clean("- **CLARIFICATION-1 (owner: business).** Which currency?\n"),
  },

  // A spec that documents the family names it in code formatting. The mention is not a gap;
  // a marker that carries a question is one, wherever its author put the backticks.
  {
    name: "a bare marker name inside a code span is a mention, not a gap",
    fails: false,
    says: "PASS",
    body: clean("- A `[NEEDS REVIEW]` marker names a row, and the `[NEEDS ...` family is counted.\n- Matches `/^>\\s*\\[NEEDS REVIEW\\]/m`.\n"),
  },
  {
    name: "a marker carrying a question fails inside a code span too",
    fails: true,
    says: "has 1 open [NEEDS ...] marker",
    body: clean("- `[NEEDS DECISION: refund window; owner: business]`\n"),
  },
  {
    name: "a bare marker outside code formatting still fails",
    fails: true,
    says: "open [NEEDS ...] marker",
    body: clean("> [NEEDS REVIEW] written from the code. Backlog: SP-1.\n"),
  },
  {
    name: "a mention does not hide an open marker on the same line, or be listed beside one",
    fails: true,
    says: "has 1 open [NEEDS ...] marker",
    body: clean("- `[NEEDS REVIEW]` is a mention.\n- `x` [NEEDS INPUT] `[NEEDS REVIEW]`\n"),
  },

  // The translated-marker false pass: a spec in another language whose author translated
  // the marker family printed PASS with every gap still open.
  {
    name: "a marker translated into Chinese fails instead of passing silently",
    fails: true,
    says: "shaped like an open marker",
    body: clean("- [需要澄清: 退款窗口是几天?]\n"),
  },
  {
    name: "a marker translated into Polish fails",
    fails: true,
    says: "shaped like an open marker",
    body: clean("- [BRAK DECYZJI: model cenowy; wlasciciel: biznes]\n"),
  },
  {
    name: "an invented marker type fails",
    fails: true,
    says: "not one of the four forms",
    body: clean("- [TODO: decide the retry budget]\n"),
  },
  {
    name: "the failure names where the rule is written down",
    fails: true,
    says: "working-language.md",
    body: clean("- [需要决策: 定价; 负责人: 业务]\n"),
  },

  // The other direction: ordinary markdown is not an open marker. A gate that fires on a
  // link is a gate people learn to route around.
  {
    name: "a markdown link is not a marker",
    fails: false,
    says: "PASS",
    body: clean("- See [the pricing ADR](../docs/decision-records/ADR-004-pricing.md).\n"),
  },
  {
    name: "a link whose text is shouty with a colon is not a marker",
    fails: false,
    says: "PASS",
    body: clean("- See [ADR-004: pricing](../docs/decision-records/ADR-004-pricing.md).\n"),
  },
  {
    name: "a link whose text is not ASCII is not a marker",
    fails: false,
    says: "PASS",
    body: clean("- Zobacz [decyzja: cennik](../docs/decision-records/ADR-004-pricing.md).\n"),
  },
  {
    name: "checkboxes, footnotes and reference links are not markers",
    fails: false,
    says: "PASS",
    body: clean("- [ ] not done\n- [x] done\n- a footnote[^1] and a [reference][ref]\n"),
  },
  {
    name: "prose in a language other than English is not a marker",
    fails: false,
    says: "PASS",
    body: clean("- System MUSI przechwycic platnosc w ciagu 7 dni (kwota w groszach).\n"),
  },

  // The template's required `## Open questions` section, which the gate did not read.
  // Every shape below was reproduced passing with the questions still live.
  {
    name: "no Open questions section fails",
    fails: true,
    says: "no '## Open questions' section",
    body: `# Payments\n\n${CLARIFIED}\n## Requirements\n\n- The system MUST capture.\n`,
  },
  {
    name: "a translated Open questions heading fails as a missing one",
    fails: true,
    says: "no '## Open questions' section",
    body: `# Payments\n\n${CLARIFIED}\n## Requirements\n\n- MUSI przechwycic.\n\n## Pytania otwarte\n\nBrak.\n`,
  },
  {
    name: "a question in prose under Open questions fails",
    fails: true,
    says: "live line(s) under '## Open questions'",
    body: clean().replace("None known.", "Do we refund the fee on a partial refund?"),
  },
  {
    name: "a question phrased as a statement fails",
    fails: true,
    says: "live line(s) under '## Open questions'",
    body: clean().replace("None known.", "The refund window is still undecided."),
  },
  {
    name: "a table of open items fails",
    fails: true,
    says: "live line(s) under '## Open questions'",
    body: clean().replace("None known.", "| Gap | Owner |\n|---|---|\n| refund window | business |"),
  },
  {
    name: "an item resolved above but still listed below fails",
    fails: true,
    says: "live line(s) under '## Open questions'",
    body: clean().replace("None known.", "None known.\n\nRefund window: answered in Clarifications, kept here for context."),
  },
  {
    name: "the failure lists the live lines with their line numbers",
    fails: true,
    says: "Do we refund the fee",
    body: clean().replace("None known.", "Do we refund the fee on a partial refund?"),
  },
  {
    name: "'None.' and other plain forms of nothing-open pass",
    fails: false,
    says: "PASS",
    body: clean().replace("None known.", "None."),
  },
  {
    name: "guidance inside an HTML comment is not live content",
    fails: false,
    says: "PASS",
    body: clean().replace("None known.", "<!-- write real gaps here, or leave the line below -->\nNone known."),
  },
  {
    name: "a multi-line HTML comment is not live content",
    fails: false,
    says: "PASS",
    body: clean().replace("None known.", "<!-- an example:\n\n| Gap | Owner |\n|---|---|\n| refund window | business |\n-->\nNone known."),
  },
  {
    // The shipped template's own section, verbatim - the placeholder must not trip the
    // rule the placeholder teaches.
    name: "the shipped template's Open questions section does not trip the rule",
    fails: false,
    says: "PASS",
    body: `# Payments\n\n${CLARIFIED}\n## Requirements\n\n- The system MUST capture.\n\n${templateOpenQuestions()}`,
  },

  // What the skills write has to be what the gate accepts. A deferral recorded as an answer
  // passes; a build input that does not exist yet does not.
  {
    name: "a deferral recorded under Clarifications passes",
    fails: false,
    says: "PASS",
    body: clean().replace("the currency of the capture.\n", "the currency of the capture.\n- Q: which ledger holds refunds? -> A: deferred to the architect, decided in planning.\n"),
  },
  {
    name: "a missing input fails even beside a recorded deferral",
    fails: true,
    says: "open [NEEDS ...] marker",
    body: clean("- [NEEDS INPUT: refund screen design; owner: designer]\n"),
  },
  {
    name: "a spec seeded from code is held by its review marker",
    fails: true,
    says: "open [NEEDS ...] marker",
    body: `> [NEEDS REVIEW] drafted by the adoption run on 2026-09-03 from the routes. Backlog: PAY-1.\n\n${clean()}`,
  },
  { name: "the same seeded spec passes once a person has read it", fails: false, says: "PASS", body: clean() },

  // A gate that cannot read its spec must not report on it.
  { name: "a spec file that does not exist fails", fails: true, says: "not found", absent: true },
];

let failures = 0;
for (const c of CASES) {
  const { code, out } = c.absent ? gate(join(tmpdir(), "clarify-gate-test-absent", "spec.md")) : run(c.body);
  const want = c.fails ? 1 : 0;
  if (code !== want) {
    failures++;
    console.log(`  FAIL  ${c.name} - expected exit ${want}, got ${code}\n${out.replace(/^/gm, "        ")}`);
  } else if (c.says && !out.includes(c.says)) {
    failures++;
    console.log(`  FAIL  ${c.name} - exit ${code} is right but the output never says "${c.says}"\n${out.replace(/^/gm, "        ")}`);
  } else {
    console.log(`  ok    ${c.name}`);
  }
}

// --- where the clarify record goes -----------------------------------------------------
// The skill used to say "just after the highest-level contextual/overview section per the
// spec template", which is a judgement over 16 headings: two runs could place the section
// differently, and the second one that guesses wrong writes a duplicate heading. The
// template now marks the position. Both halves are asserted, because a template that simply
// shipped the heading would satisfy the first: the gate greps for `^## Clarifications`, so
// carrying it in the template would pass every spec where no clarify session ever ran.
const TEMPLATE_BODY = readFileSync(TEMPLATE, "utf8");
const anchorCases = () => {
  const lines = TEMPLATE_BODY.split("\n");
  const anchor = lines.findIndex((l) => l.includes("CLARIFY-ANCHOR"));
  const purpose = lines.findIndex((l) => /^## Purpose\s*$/.test(l));
  const scope = lines.findIndex((l) => /^## Scope\s*$/.test(l));
  return [
    ["the template marks where the clarify record goes", anchor >= 0],
    ["the anchor sits between Purpose and Scope, so two runs agree", anchor > purpose && anchor < scope && purpose >= 0 && scope >= 0],
    ["the template does not ship the heading itself, which would pass the gate for free", !/^## Clarifications/m.test(TEMPLATE_BODY)],
  ];
};

for (const [name, ok] of anchorCases()) {
  if (ok) {
    console.log(`  ok    ${name}`);
  } else {
    failures++;
    console.log(`  FAIL  ${name} - ${TEMPLATE}`);
  }
}

// --- the spec shape the gate depends on ----------------------------------------------
// `**Status:** ready-to-develop` is what the rest of the method reads as "settled", and
// nothing read or wrote it - so it sat on specs whose gate fails, with every other guard
// green. spec-structure re-runs the real gate on any spec claiming it, which is the half
// that can be mechanical; these cases assert it in both directions, including the one that
// matters most for adoption - an honest draft must not be a violation.
//
// The same guard also holds the shape the gate reads: the gate greps for the FIRST
// `## Clarifications`, so a spec carrying two of them passes with half its record hidden.
const STRUCTURE = join(process.cwd(), "standard/scripts/spec-structure.mjs");

const ROSTER = "# Personas\n\n## The roster\n\n| Persona | Cares about |\n|---|---|\n| `Owner-operator Olga` | money arriving |\n";

const structure = (specBody, personas = ROSTER, { noPersonas = false, extraFiles = {}, rosterFile = "roles.md" } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), "spec-status-test-"));
  mkdirSync(join(dir, "specs", "payments"), { recursive: true });
  mkdirSync(join(dir, "docs"), { recursive: true });
  // A roster, so the persona check has something to hold and these cases are only about
  // the status. The spec below names one.
  if (!noPersonas) writeFileSync(join(dir, "docs", rosterFile), personas);
  if (specBody !== null) writeFileSync(join(dir, "specs", "payments", "spec.md"), specBody);
  for (const [rel, body] of Object.entries(extraFiles)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), body);
  }
  const r = spawnSync("node", [STRUCTURE, "--block"], { cwd: dir, encoding: "utf8" });
  rmSync(dir, { recursive: true, force: true });
  return { code: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
};

const withStatus = (status, body) => `# Payments\n\n**Serves:** \`Owner-operator Olga\`\n**Status:** ${status}\n\n${body}`;

const STRUCTURE_CASES = [
  {
    name: "a spec claiming live while the gate fails is reported",
    fails: true,
    says: "claiming a status the clarify gate does not grant",
    body: withStatus("live", "## Requirements\n\n- The system MUST capture.\n"),
  },
  {
    name: "a spec claiming ready-to-develop with a live open question is reported",
    fails: true,
    says: "says `ready-to-develop`",
    body: withStatus("ready-to-develop", `${CLARIFIED}\n## Open questions\n\nThe refund window is undecided.\n`),
  },
  ...["Live", "LIVE", "Ready-to-develop", "live (shipped)", "**live** - since May"].map((status) => ({
    name: `a status written \`${status}\` claims the gate as much as the plain word does`,
    fails: true,
    says: "claiming a status the clarify gate does not grant",
    body: withStatus(status, "## Requirements\n\n- [NEEDS DECISION: refund window; owner: business]\n"),
  })),
  {
    name: "an honest in-refinement draft with open questions is not a violation",
    fails: false,
    says: "OK",
    body: withStatus("in-refinement", "## Requirements\n\n- [NEEDS DECISION: refund window; owner: business]\n"),
  },
  {
    name: "a spec that earns its status passes",
    fails: false,
    says: "OK",
    body: withStatus("live", `${CLARIFIED}\n## Requirements\n\n- The system MUST capture.\n\n## Open questions\n\nNone known.\n`),
  },
  {
    name: "the template's unfilled list of statuses is not a claim",
    fails: false,
    says: "OK",
    body: withStatus("in-refinement | ready-to-develop | in-development | live | retired", "## Requirements\n\n- The system MUST capture.\n"),
  },
  {
    // An unfilled marker is not a persona, in either shape the shipped templates use. The
    // angle form was excluded from the roster and the mustache form was not, so a repo that
    // shipped personas.md untouched handed the gate a live roster entry named after the
    // placeholder - and a spec quoting it passed the persona gate serving nobody.
    //
    // Once neither shape parses, this roster holds no persona at all, and an empty roster is
    // reported as unreadable rather than as a spec that happens to serve nobody - a stricter
    // answer to the same defect, because an unreadable roster is a membership test with
    // nothing left to contradict.
    name: "an unfilled roster marker is not a persona a spec can serve",
    fails: true,
    says: "no role could be read from the roster",
    personas: "# Personas\n\n## The roster\n\n| Persona | Primary? |\n|---|---|\n| `{{PERSONA_NAME_AND_ROLE}}` | yes |\n",
    body: "# Payments\n\n**Serves:** `{{PERSONA_NAME_AND_ROLE}}`\n**Status:** in-refinement\n\n## Requirements\n\n- The system MUST capture.\n",
  },
  {
    // The same silent-disable shape, one check over: scoping the roster scan to a heading
    // meant a translated heading fell back to reading the whole file, worked example
    // included, and widened the roster instead of narrowing it.
    name: "a translated roster heading fails instead of widening the roster",
    fails: true,
    says: "no '## The roster' section",
    personas: "# Persony\n\n## Zespol\n\n| Persona | Zalezy jej na |\n|---|---|\n| `Owner-operator Olga` | pieniadze |\n",
    body: withStatus("in-refinement", "## Requirements\n\n- The system MUST capture.\n"),
  },

  // A duplicated section heading. The spec below passes the clarify gate - the gate stops
  // at the first `## Clarifications` - so nothing else in the toolchain can see the split.
  {
    name: "a second Clarifications heading is reported instead of passing",
    fails: true,
    says: "appears more than once",
    body: withStatus(
      "ready-to-develop",
      `${CLARIFIED}\n## Requirements\n\n- The system MUST capture.\n\n${CLARIFIED}\n## Open questions\n\nNone known.\n`,
    ),
  },
  {
    name: "the duplicate report names the heading and both line numbers",
    fails: true,
    says: "'## Clarifications' at lines",
    body: withStatus(
      "in-refinement",
      `${CLARIFIED}\n## Requirements\n\n- The system MUST capture.\n\n${CLARIFIED}`,
    ),
  },
  {
    name: "two sessions under one Clarifications heading - the shape the skill asks for - pass",
    fails: false,
    says: "OK",
    body: withStatus(
      "ready-to-develop",
      "## Clarifications\n\n### Session 2026-08-04\n\n- Q: which currency? -> A: the capture's.\n\n### Session 2026-08-05\n\n- Q: partial refunds? -> A: yes.\n\n## Requirements\n\n- The system MUST capture.\n\n## Open questions\n\nNone known.\n",
    ),
  },
  {
    name: "a repeated third-level heading is not a duplicate - they repeat by design",
    fails: false,
    says: "OK",
    body: withStatus(
      "in-refinement",
      "## Requirements\n\n### Capture\n\n- The system MUST capture.\n\n## Cross-capability interactions\n\n### Capture\n\nThe ledger reads it.\n",
    ),
  },
  {
    name: "a heading quoted inside a fenced block is not the spec's own structure",
    fails: false,
    says: "OK",
    body: withStatus(
      "in-refinement",
      "## Requirements\n\n- The system MUST capture.\n\n## Core concepts\n\nA session is recorded like this:\n\n```markdown\n## Clarifications\n\n### Session 2026-08-04\n```\n\n```markdown\n## Clarifications\n\n### Session 2026-08-05\n```\n",
    ),
  },
  {
    name: "a heading inside an HTML comment is guidance, not a second section",
    fails: false,
    says: "OK",
    body: withStatus(
      "in-refinement",
      `${CLARIFIED}\n<!--\n## Clarifications\n\nkeep every session under the one heading above\n-->\n\n## Requirements\n\n- The system MUST capture.\n`,
    ),
  },
];

for (const c of STRUCTURE_CASES) {
  const { code, out } = structure(c.body, c.personas, c);
  const want = c.fails ? 1 : 0;
  if (code !== want) {
    failures++;
    console.log(`  FAIL  ${c.name} - expected exit ${want}, got ${code}\n${out.replace(/^/gm, "        ")}`);
  } else if (!out.includes(c.says)) {
    failures++;
    console.log(`  FAIL  ${c.name} - exit ${code} is right but the output never says "${c.says}"\n${out.replace(/^/gm, "        ")}`);
  } else {
    console.log(`  ok    ${c.name}`);
  }
}

// --- the tier that has to be paid for -------------------------------------------------
// `**Spec tier:** buildable` is the other field the method reads as a promise, and the
// sections that make it true were required by the template alone - so a buildable spec
// shipped with no contracts at all and the sections were retrofitted by hand later.
//
// Most of these cases are the shapes that must KEEP passing, because a guard that fires on
// them is a guard somebody deletes: the behavioral escape hatch (R9), a section that
// honestly says there is nothing to state, a section whose body opens with a sub-heading,
// a heading carrying a parenthetical, and a named sub-spec that extends the capability's
// spec rather than repeating it.
const CONTRACTS = `## Data contracts

\`payments\` owns the \`payment\` table: \`id\` (uuid), \`amount_minor\` (integer, cents).

## Interface contracts

\`POST /payments\` - captures. 201 on success, 409 on a duplicate idempotency key.

## Acceptance criteria

- **capture.** GIVEN an authorized card WHEN capture runs THEN the payment is 201.
`;

const withTier = (tier, body) =>
  `# Payments\n\n${tier === null ? "" : `**Spec tier:** ${tier}\n`}**Serves:** \`Owner-operator Olga\`\n**Status:** in-refinement\n\n${body}`;

const TIER_CASES = [
  {
    name: "a buildable spec with no contracts at all is reported, naming every missing section",
    fails: true,
    says: "missing: ## Data contracts, ## Interface contracts, ## Acceptance criteria",
    body: withTier("buildable", "## Purpose\n\nTake money.\n"),
  },
  {
    name: "the reported spec is told how to declare the behavioral tier instead",
    fails: true,
    says: "declare `**Spec tier:** behavioral` and justify it",
    body: withTier("buildable", "## Purpose\n\nTake money.\n"),
  },
  {
    name: "a buildable spec carrying its contracts passes",
    fails: false,
    says: "OK",
    body: withTier("buildable", CONTRACTS),
  },
  {
    name: "a section that honestly says there is nothing to state passes - the heading stays, the claim is explicit",
    fails: false,
    says: "OK",
    body: withTier("buildable", CONTRACTS.replace(/`payments` owns.*$/m, "None - this capability persists nothing; it forwards to the processor.")),
  },
  {
    name: "a heading with an empty body is not a section",
    fails: true,
    says: "missing: ## Data contracts",
    body: withTier("buildable", CONTRACTS.replace(/`payments` owns.*$/m, "")),
  },
  {
    name: "a section carrying nothing but the template's own comment is not a section",
    fails: true,
    says: "missing: ## Data contracts",
    body: withTier("buildable", CONTRACTS.replace(/`payments` owns.*$/m, "<!-- buildable: REQUIRED. Verbatim. -->")),
  },
  {
    name: "a section whose body opens with a sub-heading is filled",
    fails: false,
    says: "OK",
    body: withTier("buildable", CONTRACTS.replace(/`payments` owns.*$/m, "### Tables\n\n`payment`: `id` (uuid), `amount_minor` (integer).")),
  },
  {
    name: "a heading carrying a parenthetical still satisfies the requirement",
    fails: false,
    says: "OK",
    body: withTier("buildable", CONTRACTS.replace("## Acceptance criteria", "## Acceptance criteria (capture)")),
  },
  {
    name: "the behavioral tier is still an escape hatch, not a violation (R9)",
    fails: false,
    says: "OK",
    body: withTier("behavioral", "## Purpose\n\nTake money. Buildable is not available: the processor owns the contract.\n"),
  },
  {
    name: "a spec that declares no tier is warned about, not failed - a guard that blocks every undeclared spec gets switched off",
    fails: false,
    says: "declare no `**Spec tier:**`",
    body: withTier(null, "## Purpose\n\nTake money.\n"),
  },
  {
    name: "the template's unfilled list of tiers is not a declaration",
    fails: false,
    says: "declare no `**Spec tier:**`",
    body: withTier("buildable | behavioral", "## Purpose\n\nTake money.\n"),
  },
  ...["tbd", "buildable-ish"].map((tier) => ({
    name: `a tier of \`${tier}\` is neither tier, and fails`,
    fails: true,
    says: `says "${tier}"`,
    body: withTier(tier, "## Purpose\n\nTake money.\n"),
  })),
  {
    name: "a buildable tier carrying a note is still held to its sections",
    fails: true,
    says: "missing: ## Data contracts",
    body: withTier("Buildable (contracts to follow)", "## Purpose\n\nTake money.\n"),
  },
  {
    name: "a behavioral tier carrying its justification is not a violation",
    fails: false,
    says: "OK",
    body: withTier("behavioral - the processor owns the contract", "## Purpose\n\nTake money.\n"),
  },
  {
    name: "a named sub-spec is not held to the tier its capability's spec declares",
    fails: false,
    says: "OK",
    body: withTier("buildable", CONTRACTS),
    extraFiles: { "specs/payments/refunds.md": "# Refunds\n\n**Serves:** `Owner-operator Olga`\n\n## Purpose\n\nThe refund path of payments.\n" },
  },
  {
    name: "a sub-spec that claims the buildable tier itself is held to it",
    fails: true,
    says: "specs/payments/refunds.md",
    body: withTier("buildable", CONTRACTS),
    extraFiles: { "specs/payments/refunds.md": "# Refunds\n\n**Spec tier:** buildable\n**Serves:** `Owner-operator Olga`\n\n## Purpose\n\nThe refund path.\n" },
  },
];

for (const c of TIER_CASES) {
  const { code, out } = structure(c.body, ROSTER, { extraFiles: c.extraFiles });
  const want = c.fails ? 1 : 0;
  if (code !== want) {
    failures++;
    console.log(`  FAIL  ${c.name} - expected exit ${want}, got ${code}\n${out.replace(/^/gm, "        ")}`);
  } else if (!out.includes(c.says)) {
    failures++;
    console.log(`  FAIL  ${c.name} - exit ${code} is right but the output never says "${c.says}"\n${out.replace(/^/gm, "        ")}`);
  } else {
    console.log(`  ok    ${c.name}`);
  }
}

// --- the persona gate, checked against the roster ---------------------------------------
// R10 says every capability spec names the persona it serves, and personas-write states the
// consequence: a persona missing from the roster "does not exist as far as R10 is concerned".
// The check said otherwise. It was a three-way OR whose first arm passed any non-placeholder
// `**Serves:**` string without ever opening personas.md, so the two roster-aware arms behind
// it could never fire and the roster constrained nothing. A spec could serve `Whoever I like`,
// or write the phrase "for whom" and name nobody, and the guard printed OK - and stripping the
// backticks off every roster row (which empties the parsed roster) changed no verdict either,
// because nothing was being compared against it. These cases pin the roster as the constraint
// in both directions, including the silence that hid it.
const NO_BACKTICKS = "# Personas\n\n## The roster\n\n| Persona | Cares about |\n|---|---|\n| Owner-operator Olga | money arriving |\n";
const PLACEHOLDER_ROSTER = "# Personas\n\n## The roster\n\n| Persona | Primary? | One-line |\n|---|---|---|\n| `<Name + role>` | yes | (fill at adoption) |\n";
const REQUIREMENTS = "## Requirements\n\n- The system MUST capture.\n";
const withServes = (serves, body = REQUIREMENTS) => `# Payments\n\n${serves}**Status:** in-refinement\n\n${body}`;

const PERSONA_CASES = [
  {
    name: "a Serves naming a persona on the roster passes",
    fails: false,
    says: "OK",
    body: withServes("**Serves:** `Owner-operator Olga` - money must land without her chasing it.\n"),
  },
  {
    name: "a Serves naming a persona who is not on the roster fails",
    fails: true,
    says: "not on the roster",
    body: withServes("**Serves:** `Whoever I like`\n"),
  },
  {
    name: "the failure quotes the name the spec claimed and the roster it is not in",
    fails: true,
    says: 'serves "Whoever I like"',
    body: withServes("**Serves:** `Whoever I like`\n"),
  },
  {
    name: "a Serves naming two personas passes when both are on the roster",
    fails: false,
    says: "OK",
    personas: `${ROSTER}| \`Agency admin Adam\` | reconciling in bulk |\n`,
    body: withServes("**Serves:** `Agency admin Adam` reconciles in bulk; `Owner-operator Olga` never reconciles at all.\n"),
  },
  {
    // Reading only the first backticked name would fail this one: the roster persona is the
    // second name in the value. R10 asks the spec to name the persona it serves, and it does.
    name: "the whole Serves value is read, so a roster persona named after another still counts",
    fails: false,
    says: "OK",
    body: withServes("**Serves:** the finance team indirectly, and `Owner-operator Olga` directly.\n"),
  },
  {
    // Found in review, not in the wild: scoping the value to the field truncated it at the end
    // of the line, so a value long enough to wrap - which is any value that says how it serves
    // two personas - was judged on its first line alone and reported as off-roster.
    name: "a Serves value that wraps onto the next line is read to the end of the value",
    fails: false,
    says: "OK",
    body: withServes("**Serves:** the small landlord who never opens a back office -\n`Owner-operator Olga` - so capture must be one tap.\n"),
  },
  {
    name: "a wrapped Serves value naming nobody on the roster still fails",
    fails: true,
    says: "not on the roster",
    body: withServes("**Serves:** the small landlord who never opens a back office -\n`Whoever I like` - so capture must be one tap.\n"),
  },

  // A roster the guard cannot read is not a roster that forbids nothing. Both shapes below
  // parse to zero personas, which is the state every membership test passes silently.
  {
    name: "a roster whose rows lost their backticks fails instead of emptying the check",
    fails: true,
    says: "no role could be read from the roster",
    personas: NO_BACKTICKS,
    body: withServes("**Serves:** `Owner-operator Olga`\n"),
  },
  {
    name: "a roster still carrying only the shipped placeholder fails the same way",
    fails: true,
    says: "no role could be read from the roster",
    personas: PLACEHOLDER_ROSTER,
    body: withServes("**Serves:** `Owner-operator Olga`\n"),
  },

  // The other two arms of the old OR, each of which passed a spec that serves nobody.
  {
    name: "the phrase 'for whom' no longer stands in for naming a persona",
    fails: true,
    says: "no role named",
    body: withServes("", `This section explains for whom the capability exists.\n\n${REQUIREMENTS}`),
  },
  {
    name: "an unfilled Serves placeholder is a spec that serves nobody",
    fails: true,
    says: "no role named",
    body: withServes("**Serves:** `<persona from docs/personas.md>`   <!-- required (ADR-006) -->\n"),
  },
  {
    // GATE-21 was an ASCII-only placeholder test in this same script, which made a translated
    // but unfilled shell invisible. The membership test is roster-name comparison and the
    // filled test is `\p{L}`-based, so both halves stay honest in another language.
    name: "a roster and a Serves written in another language are checked, not waved through",
    fails: true,
    says: "no role named",
    personas: "# Persony\n\n## The roster\n\n| Persona | Zalezy jej na |\n|---|---|\n| `Wlascicielka Ola` | pieniadze |\n",
    body: withServes("**Serves:** `<角色名>`\n"),
  },

  // The escape hatches that were already there, and stay: prose may name the persona, a
  // repo may have no roster yet, and a template is not a spec.
  {
    name: "a spec with no Serves field that names a roster persona in prose passes",
    fails: false,
    says: "OK",
    body: withServes("", `Owner-operator Olga runs the property herself, so capture must be one tap.\n\n${REQUIREMENTS}`),
  },
  {
    name: "a repo with no personas.md and no capability specs is not a violation",
    fails: false,
    says: "role check skipped",
    noPersonas: true,
    body: null,
  },
  {
    name: "a capability spec with no roster anywhere to check it against still fails",
    fails: true,
    says: "no docs/roles.md roster",
    noPersonas: true,
    body: withServes("**Serves:** `Owner-operator Olga`\n"),
  },
  {
    // The shipped template, read rather than restated: its unfilled `**Serves:**` placeholder
    // must not be graded as a spec that serves nobody, or every adopting repo starts red.
    name: "the shipped capability template sitting in specs/ is not a capability spec",
    fails: false,
    says: "OK",
    extraFiles: { "specs/payments/capability-spec.template.md": readFileSync(TEMPLATE, "utf8") },
    body: withServes("**Serves:** `Owner-operator Olga`\n"),
  },
];

// --- the mid-workflow state CI actually sees -------------------------------------------
// `--base <ref> --block` is the form the shipped workflow runs, and it is the only one that
// reads a diff. Between /spec-plan and /spec-reconcile that diff carries the Phase 0/1
// outputs the plan writes - research.md, data-model.md, quickstart.md, contracts/ - and the
// persona gate read all four as capability specs that serve nobody, failing CI on a state
// the guard's own full-tree comment calls legitimate. These cases build that branch for real.
const planStage = (files) => {
  const dir = mkdtempSync(join(tmpdir(), "spec-plan-stage-test-"));
  const git = (...a) =>
    spawnSync("git", ["-C", dir, "-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...a], {
      encoding: "utf8",
    });
  mkdirSync(join(dir, "specs", "payments"), { recursive: true });
  mkdirSync(join(dir, "docs"), { recursive: true });
  writeFileSync(join(dir, "docs", "roles.md"), ROSTER);
  writeFileSync(join(dir, "specs", "payments", "spec.md"), withStatus("in-refinement", "## Requirements\n\n- The system MUST capture.\n"));
  git("init", "-q", "-b", "main");
  git("add", "-A");
  git("commit", "-qm", "seed");
  git("checkout", "-qb", "plan-stage");
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(join(dir, rel.split("/").slice(0, -1).join("/")), { recursive: true });
    writeFileSync(join(dir, rel), body);
  }
  git("add", "-A");
  git("commit", "-qm", "plan");
  const r = spawnSync("node", [STRUCTURE, "--base", "main", "--block"], { cwd: dir, encoding: "utf8" });
  rmSync(dir, { recursive: true, force: true });
  return { code: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
};

const PLAN_OUTPUTS = {
  "specs/payments/plan.md": "# Plan\n",
  "specs/payments/research.md": "# Research\n",
  "specs/payments/data-model.md": "# Data model\n",
  "specs/payments/quickstart.md": "# Quickstart\n",
  "specs/payments/contracts/capture-api.md": "# Capture API\n",
};

const PLAN_STAGE_CASES = [
  {
    name: "every artifact /spec-plan writes passes the persona gate mid-workflow",
    fails: false,
    says: "OK",
    files: PLAN_OUTPUTS,
  },
  {
    name: "a real sub-spec on the same branch is still gated",
    fails: true,
    says: "specs/payments/refunds.md",
    files: { ...PLAN_OUTPUTS, "specs/payments/refunds.md": "# Refunds\n\nWhat happens on a refund.\n" },
  },
  {
    // `contracts` and `checklists` are ordinary words. Exempting them by name anywhere under
    // specs/ would hand a whole capability an exemption for being called that.
    name: "a capability genuinely named contracts is not read as scaffolding",
    fails: true,
    says: "specs/contracts/spec.md",
    files: { "specs/contracts/spec.md": "# Contracts\n\nWhat the legal team signs.\n" },
  },
];

for (const c of [...PERSONA_CASES.map((s) => ({ ...s, kind: "tree" })), ...PLAN_STAGE_CASES.map((s) => ({ ...s, kind: "diff" }))]) {
  const { code, out } = c.kind === "diff" ? planStage(c.files) : structure(c.body, c.personas, c);
  const want = c.fails ? 1 : 0;
  if (code !== want) {
    failures++;
    console.log(`  FAIL  ${c.name} - expected exit ${want}, got ${code}\n${out.replace(/^/gm, "        ")}`);
  } else if (!out.includes(c.says)) {
    failures++;
    console.log(`  FAIL  ${c.name} - exit ${code} is right but the output never says "${c.says}"\n${out.replace(/^/gm, "        ")}`);
  } else {
    console.log(`  ok    ${c.name}`);
  }
}

// --- job stories, each proven by a named acceptance criterion (ADR-064) ------------------
// A spec named who it served and never said what they needed from it in a form a test could
// hold. The section is read for its syntax only - the label, GIVEN/WHEN/THEN, `(AC: name)` -
// so a spec in another language passes on the same terms. A full-tree run warns about a spec
// that predates the section; a change that touches the spec is held to it.
const AC = "## Acceptance criteria\n\n- **Capture succeeds.** GIVEN an authorised payment WHEN it is captured THEN it is settled.\n";
const story = (lines) => `## Job stories\n\n${lines}\n\n`;
const GOOD_STORY = "- **JS-1.** When money lands, I want it reconciled, so I can stop chasing payments.\n  - GIVEN an authorised payment WHEN it is captured THEN it shows as settled. (AC: Capture succeeds)";
const JOB_STORY_CASES = [
  { name: "a spec predating the section is warned about, not failed, in a full-tree run", fails: false, says: "no `## Job stories` section yet", body: withStatus("in-refinement", AC) },
  { name: "a job story with a scenario naming a real criterion passes", fails: false, says: "OK", body: withStatus("in-refinement", story(GOOD_STORY) + AC) },
  { name: "the criterion name is matched case-insensitively and without its full stop", fails: false, says: "OK", body: withStatus("in-refinement", story(GOOD_STORY.replace("(AC: Capture succeeds)", "(AC: capture succeeds.)")) + AC) },
  { name: "a job story with no scenario fails", fails: true, says: "has no GIVEN/WHEN/THEN scenario", body: withStatus("in-refinement", story("- **JS-1.** When money lands, I want it reconciled, so I can stop chasing payments.") + AC) },
  { name: "a scenario naming no criterion fails", fails: true, says: "naming no acceptance criterion", body: withStatus("in-refinement", story(GOOD_STORY.replace(" (AC: Capture succeeds)", "")) + AC) },
  { name: "a scenario naming a criterion that does not exist fails", fails: true, says: "not a bold criterion name", body: withStatus("in-refinement", story(GOOD_STORY.replace("Capture succeeds", "Refund succeeds")) + AC) },
  { name: "four job stories fail the cap of three", fails: true, says: "at most 3", body: withStatus("in-refinement", story([1, 2, 3, 4].map((n) => GOOD_STORY.replace("JS-1", `JS-${n}`)).join("\n")) + AC) },
  { name: "the template's job story copied unfilled is not a job story", fails: true, says: "JS-1 is not filled in", body: withStatus("in-refinement", story("- **JS-1.** When <situation>, I want <motivation>, so I can <outcome>.\n  - GIVEN <state> WHEN <event> THEN <outcome>. (AC: <criterion name>)") + AC) },
  { name: "a section with no labelled job story fails", fails: true, says: "no `**JS-n.**` job story", body: withStatus("in-refinement", story("When money lands, I want it reconciled.") + AC) },
  { name: "a scenario wrapped across lines is read as one", fails: false, says: "OK", body: withStatus("in-refinement", story("- **JS-1.** When money lands, I want it reconciled,\n  so I can stop chasing payments.\n  - GIVEN an authorised payment WHEN it is captured THEN it shows\n    as settled. (AC: Capture succeeds)") + AC) },
  { name: "a Gherkin-style scenario on several lines is read as one", fails: false, says: "OK", body: withStatus("in-refinement", story("- **JS-1.** When money lands, I want it reconciled, so I can stop chasing payments.\n  - GIVEN an authorised payment\n    WHEN it is captured\n    THEN it shows as settled. (AC: Capture succeeds)") + AC) },
  { name: "a spec saved with CRLF line endings is read the same", fails: false, says: "OK", body: withStatus("in-refinement", story(GOOD_STORY) + AC).replace(/\n/g, "\r\n") },
  { name: "a shell comment in a fenced block does not end the criteria section", fails: false, says: "OK", body: withStatus("in-refinement", story(GOOD_STORY) + "## Acceptance criteria\n\n```bash\n# run it\n```\n\n- **Capture succeeds.** GIVEN x WHEN y THEN z.\n") },
  { name: "a less-than sign in prose is not a placeholder", fails: false, says: "OK", body: withStatus("in-refinement", story(GOOD_STORY.replace("it shows as settled", "it settles in < 2s")) + AC) },
  { name: "a criterion name with parentheses and emphasis is linked", fails: false, says: "OK", body: withStatus("in-refinement", story(GOOD_STORY.replace("(AC: Capture succeeds)", "(AC: `Capture (partial) is idempotent`)")) + "## Acceptance criteria\n\n- **Capture (partial) is *idempotent*.** GIVEN x WHEN y THEN z.\n") },
  { name: "every criterion a scenario names is checked, not only the first", fails: true, says: "AC: Nonexistent", body: withStatus("in-refinement", story(GOOD_STORY.replace("(AC: Capture succeeds)", "(AC: Capture succeeds) (AC: Nonexistent)")) + AC) },
  { name: "a retired spec with a reason after the word is exempt", fails: false, says: "OK", body: withStatus("Retired - superseded by billing", story("- **JS-1.** placeholder <x>") + AC) },
  { name: "a role name is matched as a word, not a substring", fails: true, says: "not on the roster", body: withStatus("in-refinement", story(GOOD_STORY) + AC).replace("`Owner-operator Olga`", "`Ghost writer`"), personas: "# Roles\n\n## The roster\n\n| Role | Primary? |\n|---|---|\n| `Host` | yes |\n" },
  { name: "a sub-spec without its own section is not held to it", fails: false, says: "OK", body: withStatus("in-refinement", story(GOOD_STORY) + AC), extraFiles: { "specs/payments/refunds.md": "# Refunds\n\n**Serves:** `Owner-operator Olga`\n\nWhat a refund does.\n" }, quiet: "refunds.md" },
  { name: "a legacy docs/personas.md roster is still read, with a note on how to move it", fails: false, says: "the name it had before roles", body: withStatus("in-refinement", story(GOOD_STORY) + AC), rosterFile: "personas.md" },
];

// The diff form: the spec this change touches is held to the section.
const changeSpec = (before, after, renameTo) => {
  const dir = mkdtempSync(join(tmpdir(), "spec-job-story-test-"));
  const git = (...a) =>
    spawnSync("git", ["-C", dir, "-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8" });
  mkdirSync(join(dir, "specs", "payments"), { recursive: true });
  mkdirSync(join(dir, "docs"), { recursive: true });
  writeFileSync(join(dir, "docs", "roles.md"), ROSTER);
  writeFileSync(join(dir, "specs", "payments", "spec.md"), before);
  git("init", "-q", "-b", "main");
  git("add", "-A");
  git("commit", "-qm", "seed");
  git("checkout", "-qb", "change");
  if (renameTo) {
    mkdirSync(dirname(join(dir, renameTo)), { recursive: true });
    git("mv", "specs/payments/spec.md", renameTo);
  } else writeFileSync(join(dir, "specs", "payments", "spec.md"), after);
  git("commit", "-qam", "change");
  const r = spawnSync("node", [STRUCTURE, "--base", "main", "--block"], { cwd: dir, encoding: "utf8" });
  rmSync(dir, { recursive: true, force: true });
  return { code: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
};
const JOB_STORY_DIFF_CASES = [
  { name: "deleting the job stories section fails the change that does it", fails: true, says: "changed without job stories", before: withStatus("in-refinement", story(GOOD_STORY) + AC), after: withStatus("in-refinement", AC) },
  { name: "renaming spec.md to a sub-spec name fails", fails: true, says: "without their spec.md", before: withStatus("in-refinement", story(GOOD_STORY) + AC), renameTo: "specs/payments/overview.md" },
  { name: "renaming spec.md to a template name fails", fails: true, says: "without their spec.md", before: withStatus("in-refinement", story(GOOD_STORY) + AC), renameTo: "specs/payments/spec.template.md" },
  { name: "renaming the whole capability directory passes", fails: false, says: "OK", before: withStatus("in-refinement", story(GOOD_STORY) + AC), renameTo: "specs/payments-capture/spec.md" },
  { name: "a spec a change touches without job stories fails", fails: true, says: "changed without job stories", before: withStatus("in-refinement", AC), after: withStatus("in-refinement", `${AC}- **Capture fails.** GIVEN a declined card WHEN it is captured THEN nothing settles.\n`) },
  { name: "a spec a change brings up to the section passes", fails: false, says: "OK", before: withStatus("in-refinement", AC), after: withStatus("in-refinement", story(GOOD_STORY) + AC) },
  { name: "a change that only renames the role in Serves is not held to the section", fails: false, says: "no `## Job stories` section yet", before: withStatus("in-refinement", AC), after: withStatus("in-refinement", AC).replace("`Owner-operator Olga`", "`Owner-operator Olga` (renamed)") },
  // The persona -> role migration renames every name in the value, and a value naming two roles
  // wraps. Setting aside only the field's first line read the renamed second line as a change.
  { name: "a rename confined to a multi-line Serves value is not held to the section", fails: false, says: "no `## Job stories` section yet", before: withStatus("in-refinement", AC).replace("`Owner-operator Olga`\n", "`Owner Olga` - money lands without chasing;\n`Agency Adam` - reconciles in bulk.\n"), after: withStatus("in-refinement", AC).replace("`Owner-operator Olga`\n", "`Owner-operator Olga` - money lands without chasing;\n`Owner-operator Olga` (agency) - reconciles in bulk.\n") },
  { name: "a multi-line Serves rename plus a change below the field is held to the section", fails: true, says: "changed without job stories", before: withStatus("in-refinement", AC).replace("`Owner-operator Olga`\n", "`Owner Olga` - money lands without chasing;\n`Agency Adam` - reconciles in bulk.\n"), after: withStatus("in-refinement", `${AC}- **Capture fails.** GIVEN a declined card WHEN it is captured THEN nothing settles.\n`).replace("`Owner-operator Olga`\n", "`Owner-operator Olga` - money lands without chasing;\n`Owner-operator Olga` (agency) - reconciles in bulk.\n") },
  { name: "a retired spec a change touches is frozen, not held to the section", fails: false, says: "OK", before: withStatus("retired", AC), after: withStatus("retired", `${AC}\nSuperseded by the new billing capability.\n`) },
];

for (const c of [...JOB_STORY_CASES.map((x) => ({ ...x, kind: "tree" })), ...JOB_STORY_DIFF_CASES.map((x) => ({ ...x, kind: "diff" }))]) {
  const { code, out } = c.kind === "diff" ? changeSpec(c.before, c.after, c.renameTo) : structure(c.body, c.personas ?? ROSTER, c);
  const want = c.fails ? 1 : 0;
  if (code !== want) {
    failures++;
    console.log(`  FAIL  ${c.name} - expected exit ${want}, got ${code}\n${out.replace(/^/gm, "        ")}`);
  } else if (!out.includes(c.says)) {
    failures++;
    console.log(`  FAIL  ${c.name} - exit ${code} is right but the output never says "${c.says}"\n${out.replace(/^/gm, "        ")}`);
  } else if (c.quiet && out.includes(c.quiet)) {
    failures++;
    console.log(`  FAIL  ${c.name} - the output names ${c.quiet}\n${out.replace(/^/gm, "        ")}`);
  } else {
    console.log(`  ok    ${c.name}`);
  }
}

// --- what counts as scaffolding the close removes --------------------------------------
// The guard warned about `checklists/` as ephemeral engine debris, and spec-specify's own
// step 7a creates `checklists/requirements.md` while minting the spec - so following the
// documented workflow in order produced a WARN telling the author to delete a file the
// standard had told them to write one command earlier, and spec-reconcile (the only step
// that deletes anything) never removed it. R13 and ADR-010 name plan.md and tasks.md and
// nothing else. Both directions: the checklist must not be warned about, and the two files
// that ARE ephemeral must still be.
const CLEAN_SPEC = withStatus("in-refinement", "## Requirements\n\n- The system MUST capture.\n");
const SCAFFOLDING_CASES = [
  {
    name: "the quality checklist spec-specify writes is not scaffolding to remove",
    files: { "specs/payments/checklists/requirements.md": "# Spec quality checklist\n\n- [x] No vague requirements\n" },
    warns: false,
  },
  {
    name: "a committed plan.md is still scaffolding to remove",
    files: { "specs/payments/plan.md": "# Plan\n\nleft behind after the work closed\n" },
    warns: true,
  },
  {
    name: "a committed tasks.md is still scaffolding to remove",
    files: { "specs/payments/tasks.md": "# Tasks\n\n- [x] done\n" },
    warns: true,
  },
];

for (const c of SCAFFOLDING_CASES) {
  const { out } = structure(CLEAN_SPEC, ROSTER, { extraFiles: c.files });
  const named = Object.keys(c.files).some((f) => out.includes(f) && out.includes("engine scaffolding is committed"));
  if (named !== c.warns) {
    failures++;
    console.log(`  FAIL  ${c.name} - expected the scaffolding warning to ${c.warns ? "" : "not "}name it\n${out.replace(/^/gm, "        ")}`);
  } else {
    console.log(`  ok    ${c.name}`);
  }
}

// --- capability names (warn only) ------------------------------------------------------
// specs/README.md, Naming: the cluster word first, then as many words as it takes. A name
// that does not read on its own is warned about and never fails the run - a rename moves the
// capability-map key, which is the owner's call. The fixture's own `specs/payments/` is one
// word, so the baseline case below asserts the warning, not its absence.
const CLUSTER_README = (rows) => `# Capability specs\n\n## Clusters\n\n${rows}\n\n## Other\n\n- \`ignored\` - after the section\n`;
const twoCaps = (readme) => ({
  "specs/booking-room-rates/spec.md": CLEAN_SPEC,
  "specs/stay-guest-bill-payments/spec.md": CLEAN_SPEC,
  ...(readme === null ? {} : { "specs/README.md": readme }),
});
const NAMING_CASES = [
  {
    name: "a one-word capability name is warned about, without failing the run",
    files: twoCaps(null),
    warns: ["one-word capability names", "specs/payments/"],
    quiet: ["- specs/booking-room-rates/\n", "does not start with a cluster"],
  },
  {
    name: "no `## Clusters` list means no cluster check",
    files: twoCaps("# Capability specs\n\n- `booking` - not under the heading\n"),
    warns: [],
    quiet: ["does not start with a cluster"],
  },
  {
    name: "a capability outside the bullet cluster list is warned about",
    files: twoCaps(CLUSTER_README("- `booking` - reservations and rates\n- `payments` - money")),
    warns: ["does not start with a cluster", "specs/stay-guest-bill-payments/"],
    quiet: ["- specs/booking-room-rates/\n", "ignored"],
  },
  {
    name: "a table cluster list is read, and a capability equal to its cluster passes the prefix check",
    files: twoCaps(CLUSTER_README("| Cluster | Meaning |\n|---|---|\n| `booking` | reservations |\n| `stay` | the guest's stay |\n| `payments` | money |")),
    warns: ["one-word capability names"],
    quiet: ["does not start with a cluster"],
  },
  {
    name: "a cluster list of placeholders only is reported as unreadable, not as a list that forbids everything",
    files: twoCaps(CLUSTER_README("- `<cluster>` - <what belongs in it>")),
    warns: ["no cluster could be read"],
    quiet: ["does not start with a cluster"],
  },
];

for (const c of NAMING_CASES) {
  const { code, out } = structure(CLEAN_SPEC, ROSTER, { extraFiles: c.files });
  const missing = c.warns.filter((s) => !out.includes(s));
  const leaked = c.quiet.filter((s) => out.includes(s));
  if (code !== 0 || missing.length || leaked.length) {
    failures++;
    const why = code !== 0 ? `exit ${code}, a naming warning must never fail` : missing.length ? `never says "${missing[0]}"` : `says "${leaked[0]}"`;
    console.log(`  FAIL  ${c.name} - ${why}\n${out.replace(/^/gm, "        ")}`);
  } else {
    console.log(`  ok    ${c.name}`);
  }
}

// --- the bridge precondition -----------------------------------------------------------
// The gate is only as good as what calls it. It was documented as a "MANDATORY PRECHECK"
// in /spec-plan and /spec-tasks's own prompts, but neither setup-plan.sh nor
// setup-tasks.sh called it - a prose instruction an agent could skip by never invoking it,
// exactly the failure mode this whole gate exists to close one layer up. These cases run
// the real scripts, from a copy of the shipped engine, against a spec that fails the gate
// and one that passes it.
const runScript = (script, specBody, { planExists = false } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), "bridge-precondition-test-"));
  cpSync(SPEC_ENGINE_DIR, join(dir, "scripts/spec"), { recursive: true });
  mkdirSync(join(dir, "specs/payments"), { recursive: true });
  writeFileSync(join(dir, "specs/payments/spec.md"), specBody);
  if (planExists) writeFileSync(join(dir, "specs/payments/plan.md"), "# existing plan\n");
  const env = { ...process.env, SPECIFY_FEATURE_DIRECTORY: "specs/payments" };
  const r = spawnSync("bash", [join(dir, "scripts/spec", script), "--json"], { cwd: dir, env, encoding: "utf8" });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  rmSync(dir, { recursive: true, force: true });
  return { code: r.status ?? 1, out };
};

const UNCLARIFIED = "# Payments\n\n## Requirements\n\n- The system MUST capture.\n\n## Open questions\n\nThe refund window is undecided.\n";
const CLARIFIED_SPEC = `# Payments\n\n${CLARIFIED}\n## Requirements\n\n- The system MUST capture within 7 days.\n\n## Open questions\n\nNone known.\n`;

const BRIDGE_CASES = [
  {
    name: "setup-plan.sh refuses an unclarified spec",
    script: "setup-plan.sh",
    body: UNCLARIFIED,
    fails: true,
    says: "no '## Clarifications' section",
  },
  {
    name: "setup-plan.sh proceeds on a clarified spec",
    script: "setup-plan.sh",
    body: CLARIFIED_SPEC,
    fails: false,
    says: "FEATURE_SPEC",
  },
  {
    name: "setup-plan.sh re-checks the gate even when plan.md already exists",
    script: "setup-plan.sh",
    body: UNCLARIFIED,
    fails: true,
    says: "no '## Clarifications' section",
    planExists: true,
  },
  {
    name: "setup-tasks.sh refuses an unclarified spec",
    script: "setup-tasks.sh",
    body: UNCLARIFIED,
    fails: true,
    says: "no '## Clarifications' section",
    planExists: true,
  },
  {
    name: "setup-tasks.sh proceeds on a clarified spec",
    script: "setup-tasks.sh",
    body: CLARIFIED_SPEC,
    fails: false,
    says: "FEATURE_DIR",
    planExists: true,
  },
];

for (const c of BRIDGE_CASES) {
  const { code, out } = runScript(c.script, c.body, { planExists: c.planExists });
  const want = c.fails ? 1 : 0;
  if (code !== want) {
    failures++;
    console.log(`  FAIL  ${c.name} - expected exit ${want}, got ${code}\n${out.replace(/^/gm, "        ")}`);
  } else if (!out.includes(c.says)) {
    failures++;
    console.log(`  FAIL  ${c.name} - exit ${code} is right but the output never says "${c.says}"\n${out.replace(/^/gm, "        ")}`);
  } else {
    console.log(`  ok    ${c.name}`);
  }
}

const total =
  CASES.length +
  anchorCases().length +
  STRUCTURE_CASES.length +
  TIER_CASES.length +
  PERSONA_CASES.length +
  PLAN_STAGE_CASES.length +
  JOB_STORY_CASES.length +
  JOB_STORY_DIFF_CASES.length +
  SCAFFOLDING_CASES.length +
  NAMING_CASES.length +
  BRIDGE_CASES.length;
if (failures) {
  console.log(`\nclarify-gate-test: FAIL - ${failures} of ${total} cases`);
  process.exit(1);
}
console.log(
  `\nclarify-gate-test: OK - ${total} cases, a spec that is not settled cannot reach plan or tasks, claim it did, or claim a depth it does not carry, and one that serves nobody on the roster or says nothing testable about what they need cannot pass`,
);
