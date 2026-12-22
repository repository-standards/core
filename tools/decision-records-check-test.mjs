#!/usr/bin/env node
// decision-records-check-test - drive the shipped decision-record index guard over real
// fixtures.
//
// The guard exists because two real defects both passed self-verify at drift 0: a second
// BDR-004 minted by following bdr-write's numbering step literally (duplicate id), and an
// Accepted BDR-004 that never made it into bdr/README.md (on disk, missing from the index).
// The cases below reproduce both directly, plus the mirror case (indexed, missing from
// disk), and check the guard is layout-agnostic: the shipped `adr/` + `bdr/` split and this
// repo's own flat `docs/decision-records/` must both be understood, and a number reused
// across the two streams (ADR-004 and BDR-004 coexisting) must not be flagged - only a
// number reused *within* one stream is a collision.
//
// Three cases cover the row-syntax half, added after a real adoption wrote its index rows as
// `[ADR-001](file.md)` - the record's own id as the link label - and the guard reported all
// three records as unindexed while their rows sat in the table. Both directions are here: the
// prefixed forms now resolve, and a genuinely absent row is still reported.
//
// Usage: node tools/decision-records-check-test.mjs   # exit 1 on any failure
// Zone 1 tooling - never shipped.

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const GUARD = join(process.cwd(), "standard/scripts/decision-records-check.mjs");

const run = (dir, { block = true, root } = {}) => {
  const rootArgs = root ? ["--root", root] : [];
  const r = spawnSync("node", [GUARD, ...rootArgs, ...(block ? ["--block"] : [])], { cwd: dir, encoding: "utf8" });
  return { code: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
};

// files: { "docs/decision-records/adr/README.md": "...", ... }
const fixture = (files) => {
  const dir = mkdtempSync(join(tmpdir(), "decision-records-check-"));
  for (const [rel, body] of Object.entries(files)) {
    const abs = join(dir, rel);
    mkdirSync(join(abs, ".."), { recursive: true });
    writeFileSync(abs, body);
  }
  return dir;
};

let failures = 0;
// Counted rather than written down. Two branches added cases and each restated the total in
// the summary line, so the number was wrong on both sides the moment they met - the same
// derived-fact drift the standard's own R4 is about.
let cases = 0;
const check = (name, { files, block = true, root, code, expect }) => {
  cases++;
  const dir = fixture(files);
  const { code: got, out } = run(dir, { block, root });
  rmSync(dir, { recursive: true, force: true });
  const wrong = got !== code || (expect && !expect.every((s) => out.includes(s)));
  if (wrong) {
    failures++;
    console.error(`  FAIL ${name}\n       expected exit ${code}${expect ? ` containing ${expect.join(" + ")}` : ""}, got ${got}\n       ${out.trim().split("\n").join("\n       ")}`);
  } else {
    console.log(`  ok    ${name}`);
  }
};

const adrReadme = (...rows) => `# ADR index\n\n| # | Title | Status |\n|---|---|---|\n${rows.join("\n")}\n`;
const bdrReadme = (...rows) => `# BDR index\n\n| # | Title | Status |\n|---|---|---|\n${rows.join("\n")}\n`;
const row = (n, file, status = "Accepted") => `| [${n}](${file}) | something | ${status} |`;
// A minimally well-formed record body. The index cases are about ids and rows, so they say
// nothing about content - but the guard also reads every record still standing for its reopening
// signal, and a fixture that is only a title would fail every one of those cases for a
// reason none of them is testing.
// It carries a confirmation for the same reason: an Accepted record without one is reported.
// `confirmation: null` leaves the section out.
const rec = (
  title,
  {
    status = "Accepted",
    revisit = "The constraint this fixture stands for is lifted.",
    confirmation = "`tools/fixture-test.mjs` asserts it in CI.",
  } = {},
) =>
  `${title}\n\n| | |\n| --- | --- |\n| **Status** | ${status} |\n\n` +
  (confirmation === null ? "" : `## Confirmation\n\n${confirmation}\n\n`) +
  `## Revisit when\n\n${revisit}\n`;

check("no docs/decision-records/ at all is nothing to check", {
  files: { "README.md": "# empty repo\n" },
  code: 0,
  expect: ["skipping"],
});

check("the shipped empty adr/ + bdr/ skeleton is clean", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme("| - | (none yet) | - |"),
    "docs/decision-records/bdr/README.md": bdrReadme("| - | (none yet) | - |"),
  },
  code: 0,
  expect: ["OK"],
});

check("a flat directory (this repo's own layout) with matching files and index is clean", {
  files: {
    "docs/decision-records/README.md": adrReadme(row("001", "ADR-001-first.md")),
    "docs/decision-records/ADR-001-first.md": rec("# ADR-001"),
  },
  code: 0,
  expect: ["OK", "1 record"],
});

check("ADR-004 and BDR-004 coexisting in one flat directory is not a collision", {
  files: {
    "docs/decision-records/README.md": adrReadme(row("004", "ADR-004-x.md")) + bdrReadme(row("004", "BDR-004-y.md")),
    "docs/decision-records/ADR-004-x.md": rec("# ADR-004"),
    "docs/decision-records/BDR-004-y.md": rec("# BDR-004"),
  },
  code: 0,
  expect: ["OK", "2 record"],
});

check("two files claiming the same number is a duplicate id (the reproduced bug)", {
  files: {
    "docs/decision-records/bdr/README.md": bdrReadme(row("004", "BDR-004-pricing-model.md")),
    "docs/decision-records/bdr/BDR-004-pricing-model.md": rec("# BDR-004: pricing"),
    "docs/decision-records/bdr/BDR-004-seat-based.md": rec("# BDR-004: seats (the duplicate)"),
  },
  code: 1,
  expect: ["duplicate id", "BDR-4", "BDR-004-pricing-model.md", "BDR-004-seat-based.md"],
});

check("an Accepted record on disk missing from the index (the other reproduced bug)", {
  files: {
    "docs/decision-records/bdr/README.md": bdrReadme(row("003", "BDR-003-earlier.md")),
    "docs/decision-records/bdr/BDR-003-earlier.md": rec("# BDR-003"),
    "docs/decision-records/bdr/BDR-004-pricing-model.md": rec("# BDR-004: pricing, never indexed"),
  },
  code: 1,
  expect: ["missing from the index", "BDR-004-pricing-model.md"],
});

check("a row labelled with the record's own id is an index row, not an invisible one", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(
      "| [ADR-001](ADR-001-first.md) | something | Accepted |",
      "| [ADR-002](ADR-002-second.md) | something | Accepted |",
    ),
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001"),
    "docs/decision-records/adr/ADR-002-second.md": rec("# ADR-002"),
  },
  code: 0,
  expect: ["OK", "2 record"],
});

check("a bare cell carrying the prefix resolves to that stream", {
  files: {
    "docs/decision-records/README.md": adrReadme("| ADR-004 | something | Accepted |") + bdrReadme("| BDR-004 | something | Accepted |"),
    "docs/decision-records/ADR-004-x.md": rec("# ADR-004"),
    "docs/decision-records/BDR-004-y.md": rec("# BDR-004"),
  },
  code: 0,
  expect: ["OK", "2 record"],
});

check("a record still missing from an index that uses the prefixed form is reported, with the accepted forms named", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme("| [ADR-001](ADR-001-first.md) | something | Accepted |"),
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001"),
    "docs/decision-records/adr/ADR-002-never-indexed.md": rec("# ADR-002"),
  },
  code: 1,
  expect: ["missing from the index", "ADR-002-never-indexed.md", "[ADR-001](FILE.md)"],
});

check("an index row citing a file that is not there", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md"), row("002", "ADR-002-removed.md", "Superseded")),
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001"),
  },
  code: 1,
  expect: ["missing from disk", "ADR-002-removed.md"],
});

check("two index rows claiming the same file/number is a duplicate id from the index side", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md"), row("001", "ADR-001-first.md")),
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001"),
  },
  code: 1,
  expect: ["duplicate id", "README row claims"],
});

check("advisory without --block: reports and exits 0", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md"), row("002", "ADR-002-gone.md")),
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001"),
  },
  block: false,
  code: 0,
  expect: ["missing from disk"],
});

// The row form nobody documents: an author who has just written ADR-001-title.md writes
// `[ADR-001](ADR-001-title.md)` in the index, because at the time the shipped README template
// carried only the `| - | (none yet) | - |` placeholder and no worked row. Before the fix that row was
// invisible to the guard, which then reported the record as "missing from the index" - about a
// record whose row was on screen. Found on a real repository (caddyserver/caddy).
check("a link label carrying the stream prefix is still an index row", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme("| [ADR-001](ADR-001-first.md) | something | Accepted |"),
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001"),
  },
  code: 0,
});

// The other direction: accepting the prefixed label must not make a genuinely missing row pass.
check("a prefixed label for one record does not cover a second, unindexed one", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme("| [ADR-001](ADR-001-first.md) | something | Accepted |"),
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001"),
    "docs/decision-records/adr/ADR-002-second.md": rec("# ADR-002"),
  },
  code: 1,
  expect: ["missing from the index", "ADR-002-second.md"],
});

// A bare row may carry the prefix too, and in a flat layout the prefix is the only thing that
// distinguishes BDR-004's row from ADR-004's - so it is read, not discarded.
check("a bare prefixed row indexes its own stream, not the other one", {
  files: {
    "docs/decision-records/README.md": adrReadme("| ADR-004 | something | Accepted |", "| BDR-004 | something | Accepted |"),
    "docs/decision-records/ADR-004-tech.md": rec("# ADR-004"),
    "docs/decision-records/BDR-004-business.md": rec("# BDR-004"),
  },
  code: 0,
});

// An example row inside an HTML comment is what every other shipped template uses to show
// its own format, and this guard read it as a real index entry - so the index README was the
// one file that could not document itself. Both directions: a commented example is ignored,
// and an uncommented row for a file that is not there still fails.
check("an example row inside an HTML comment is not an index entry", {
  files: {
    "docs/decision-records/adr/README.md":
      `${adrReadme(row("001", "ADR-001-first.md"))}\n<!-- Filled, a row reads like this:\n\n| [002](ADR-002-example.md) | an example | Accepted |\n-->\n`,
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001"),
  },
  code: 0,
});

check("a fenced example row is not an index entry either", {
  files: {
    "docs/decision-records/adr/README.md":
      `${adrReadme(row("001", "ADR-001-first.md"))}\n\`\`\`\n| [002](ADR-002-example.md) | an example | Accepted |\n\`\`\`\n`,
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001"),
  },
  code: 0,
});

check("an uncommented row for a missing file still fails after comment stripping", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md"), row("002", "ADR-002-example.md")),
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001"),
  },
  code: 1,
  expect: ["missing from disk", "ADR-002-example.md"],
});

check("a binding record with no `## Revisit when` section is reported", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md")),
    "docs/decision-records/adr/ADR-001-first.md": "# ADR-001\n\n| | |\n| --- | --- |\n| **Status** | Accepted |\n",
  },
  code: 1,
  expect: ["no reopening signal", "ADR-001-first.md", "has no `## Revisit when` section"],
});

check("a heading with nothing under it counts as no signal", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md")),
    "docs/decision-records/adr/ADR-001-first.md": `${rec("# ADR-001", { revisit: "" })}\n## Related\n\nnothing\n`,
  },
  code: 1,
  expect: ["empty `## Revisit when` section"],
});

// The failure mode the backfill exists to prevent: the template's own prompt left where the
// answer belongs. It has the heading and a non-empty body, so heading-counting calls it filled.
check("the template's prompt left in place is not an answer", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md")),
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001", {
      revisit: "The concrete signal that would invalidate this decision and trigger a new ADR - a\nthreshold crossed, a constraint lifted, a vendor or tech change.",
    }),
  },
  code: 1,
  expect: ["still carries the template's prompt text"],
});

// The two templates word their prompt differently, so recognising only the ADR one would let
// every unfilled BDR through.
check("the bdr template's prompt is recognised too", {
  files: {
    "docs/decision-records/bdr/README.md": bdrReadme(row("001", "BDR-001-first.md")),
    "docs/decision-records/bdr/BDR-001-first.md": rec("# BDR-001", {
      revisit: "The business signal that would reopen this - a metric threshold, a market shift, a\npolicy change.",
    }),
  },
  code: 1,
  expect: ["still carries the template's prompt text"],
});

// Guidance comments are not the answer either, so stripping them must not leave a body behind.
check("only an HTML comment under the heading counts as empty", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md")),
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001", { revisit: "<!-- fill this in -->" }),
  },
  code: 1,
  expect: ["empty `## Revisit when` section"],
});

check("a superseded record needs no signal - there is nothing left to reopen", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md", "Superseded by ADR-002")),
    "docs/decision-records/adr/ADR-001-first.md":
      "# ADR-001\n\n| | |\n| --- | --- |\n| **Status** | Superseded by ADR-002 |\n",
  },
  code: 0,
});

check("the word Superseded alone does not exempt a record", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md", "Superseded")),
    "docs/decision-records/adr/ADR-001-first.md": "# ADR-001\n\n| | |\n| --- | --- |\n| **Status** | Superseded |\n",
  },
  code: 1,
  expect: ["does not say by what"],
});

check("a successor named in the body is enough", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md", "Superseded")),
    "docs/decision-records/adr/ADR-001-first.md":
      "# ADR-001\n\n| | |\n| --- | --- |\n| **Status** | Superseded |\n\nSuperseded by [the gateway record](ADR-002-gateway.md).\n",
  },
  code: 0,
});

for (const name of ["adr-001-db.md", "ADR_001_db.md", "ADR-001.md", "001-db.md"]) {
  check(`a record named ${name} is reported, not invisible`, {
    files: {
      "docs/decision-records/adr/README.md": adrReadme("| - | (none yet) | - |"),
      [`docs/decision-records/adr/${name}`]: "# A decision nobody checked\n",
    },
    code: 1,
    expect: ["whose name no check reads", name],
  });
}

check("templates and other documents beside the records are not records", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme("| - | (none yet) | - |"),
    "docs/decision-records/adr/_template.md": "# ADR-000\n",
    "docs/decision-records/adr/how-we-decide.md": "# How we decide\n",
  },
  code: 0,
});

check("a placeholder is not a reopening signal", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md")),
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001", { revisit: "TBD." }),
  },
  code: 1,
  expect: ["answers `## Revisit when` with the placeholder"],
});

// "Accepted (2026-07-22) - supersedes ADR-013" still binds. Matching the word anywhere in the
// status would have exempted the record that does the superseding along with the one superseded.
check("an accepted record that supersedes another one still needs its own signal", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md", "Accepted")),
    "docs/decision-records/adr/ADR-001-first.md":
      "# ADR-001\n\n| | |\n| --- | --- |\n| **Status** | Accepted - supersedes ADR-013 |\n",
  },
  code: 1,
  expect: ["no reopening signal"],
});

check("an honest 'nothing reopens this' is a filled section", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md")),
    "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001", {
      revisit: "Nothing short of dropping the two-layer split, which this record only names.",
    }),
  },
  code: 0,
});

// Confirmation (standard ADR-063): an Accepted record has to say how it is kept. Read for
// shape like the signal above, but only on records that bind - a Proposed one may not know yet.
const confirmationCase = (name, { status = "Accepted", confirmation, code, expect }) =>
  check(name, {
    files: {
      "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md", status)),
      "docs/decision-records/adr/ADR-001-first.md": rec("# ADR-001", { status, confirmation }),
    },
    code,
    expect,
  });

confirmationCase("an accepted record with no `## Confirmation` section is reported", {
  confirmation: null,
  code: 1,
  expect: ["does not say how it is kept", "ADR-001-first.md", "has no `## Confirmation` section"],
});
confirmationCase("an empty `## Confirmation` section is reported", {
  confirmation: "",
  code: 1,
  expect: ["empty `## Confirmation` section"],
});
confirmationCase("only an HTML comment under `## Confirmation` counts as empty", {
  confirmation: "<!-- fill this in -->",
  code: 1,
  expect: ["empty `## Confirmation` section"],
});
for (const placeholder of ["TBD", "-", "n/a", "N/A.", "**TODO**", "`tbd`", "...", "To be decided"]) {
  confirmationCase(`the placeholder ${JSON.stringify(placeholder)} is not an answer`, {
    confirmation: placeholder,
    code: 1,
    expect: ["with the placeholder"],
  });
}
confirmationCase("the template's prompt left in place is not an answer", {
  confirmation:
    "How compliance with this decision is verified in practice - a test, a guard / lint, a\nCI check, a review checklist, or the doc / spec it updates.",
  code: 1,
  expect: ["template's prompt text under `## Confirmation`"],
});
confirmationCase("an honest 'review only' is an answer", { confirmation: "Review only.", code: 0 });
confirmationCase("an honest 'nothing confirms this yet' is an answer", {
  confirmation: "Nothing confirms this yet - the follow-up adds the guard.",
  code: 0,
});
confirmationCase("an emphasised Accepted status still binds", {
  status: "**Accepted - one gateway**",
  confirmation: null,
  code: 1,
  expect: ["has no `## Confirmation` section"],
});
for (const status of ["Proposed", "Superseded by ADR-002 (2026-11-01)", "Rejected"]) {
  confirmationCase(`a ${status.split(" ")[0]} record needs no confirmation`, { status, confirmation: null, code: 0 });
}

check("a front-matter `status: Accepted` record binds as well", {
  files: {
    "docs/decision-records/README.md": adrReadme(row("001", "ADR-001-first.md")),
    "docs/decision-records/ADR-001-first.md":
      "---\nstatus: Accepted\ndate: 2026-11-11\n---\n\n# ADR-001\n\n## Revisit when\n\nThe constraint is lifted.\n",
  },
  code: 1,
  expect: ["has no `## Confirmation` section"],
});
check("a front-matter record may call the section `## Compliance`", {
  files: {
    "docs/decision-records/README.md": adrReadme(row("001", "ADR-001-first.md")),
    "docs/decision-records/ADR-001-first.md":
      "---\nstatus: Accepted\n---\n\n# ADR-001\n\n## Compliance\n\n`tools/x-test.mjs` asserts it.\n\n## Revisit when\n\nThe constraint is lifted.\n",
  },
  code: 0,
});
check("a bold metadata line is read as the status, so an accepted record still needs Confirmation", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("ADR-001", "ADR-001-first.md")),
    "docs/decision-records/adr/ADR-001-first.md":
      "# ADR-001\n\n**Status:** Accepted\n\n## Revisit when\n\nThe vendor changes.\n",
  },
  code: 1,
  expect: ["has no `## Confirmation` section"],
});

check("a record whose status cannot be read is reported, not skipped", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("ADR-001", "ADR-001-first.md")),
    "docs/decision-records/adr/ADR-001-first.md": "# ADR-001\n\nWe chose it.\n\n## Revisit when\n\nThe vendor changes.\n",
  },
  code: 1,
  expect: ["status cannot be read", "ADR-001-first.md"],
});

check("a log kept in docs/ADR is named instead of skipped in silence", {
  files: { "docs/ADR/0001-use-postgres.md": "# 1\n" },
  code: 0,
  expect: ["docs/ADR looks like a decision log", "--root docs/ADR"],
});

check("a MADR `### Confirmation` nested under the outcome is the section", {
  files: {
    "docs/decision-records/README.md": adrReadme(row("001", "ADR-001-first.md")),
    "docs/decision-records/ADR-001-first.md":
      '---\nstatus: "accepted"\n---\n\n# ADR-001\n\n## Decision Outcome\n\nChosen: A.\n\n### Confirmation\n\nReview only.\n\n## Revisit when\n\nThe constraint is lifted.\n',
  },
  code: 0,
});
check("a quoted front-matter status binds, and an empty nested section is still empty", {
  files: {
    "docs/decision-records/README.md": adrReadme(row("001", "ADR-001-first.md")),
    "docs/decision-records/ADR-001-first.md":
      '---\nstatus: "accepted"\n---\n\n# ADR-001\n\n## Decision Outcome\n\n### Confirmation\n\n### Consequences\n\nSome.\n\n## Revisit when\n\nThe constraint is lifted.\n',
  },
  code: 1,
  expect: ["empty `## Confirmation` section"],
});
check("a front-matter `status: Proposed` record is exempt", {
  files: {
    "docs/decision-records/README.md": adrReadme(row("001", "ADR-001-first.md", "Proposed")),
    "docs/decision-records/ADR-001-first.md":
      "---\nstatus: Proposed\n---\n\n# ADR-001\n\n## Revisit when\n\nThe constraint is lifted.\n",
  },
  code: 0,
});

// A log written in another language (standard ADR-065). Found adopting into a repo whose 38
// records are Polish throughout: 29 of 48 findings were sections present under `## Kiedy
// zrewidować` and `## Potwierdzenie`. The stream's template declares the heading on its own
// heading line; an undeclared translation stays a missing section.
const plTemplate =
  "# ADR-NNN: <tytuł>\n\n## Potwierdzenie <!-- standard: Confirmation -->\n\nJak w praktyce sprawdzamy, że decyzja jest przestrzegana: test albo guard.\n\n" +
  "## Kiedy zrewidować <!-- standard: Revisit when -->\n\nKonkretne sygnały, które unieważniłyby tę decyzję (liczby, skala, zdarzenia).\n";
const plRec = ({ status = "Accepted", revisit = "Gdy ruch przekroczy 10 tys. wizyt dziennie.", confirmation = "Test `tenant-scope.test.ts` w CI." } = {}) =>
  `# ADR-001\n\n| | |\n| --- | --- |\n| **Status** | ${status} |\n\n` +
  (confirmation === null ? "" : `## Potwierdzenie\n\n${confirmation}\n\n`) +
  (revisit === null ? "" : `## Kiedy zrewidować\n\n${revisit}\n`);
const plCase = (name, { template = plTemplate, record, code, expect, stream = "adr" }) =>
  check(name, {
    files: {
      [`docs/decision-records/${stream}/README.md`]: adrReadme(row("001", `${stream.toUpperCase()}-001-first.md`)),
      [`docs/decision-records/${stream}/${stream.toUpperCase()}-001-first.md`]: record,
      ...(template === null ? {} : { [`docs/decision-records/${stream}/_template.md`]: template }),
    },
    code,
    expect,
  });

plCase("a localized heading the stream's template declares is the section", { record: plRec(), code: 0, expect: ["OK"] });
plCase("the same localized headings undeclared are still missing sections, with the way to declare them", {
  template: null,
  record: plRec(),
  code: 1,
  expect: ["has no `## Revisit when` section", "has no `## Confirmation` section", "<!-- standard: Revisit when -->"],
});
plCase("a declared heading the record does not have is still missing, and both names are given", {
  record: plRec({ revisit: null }),
  code: 1,
  expect: ["has no `## Revisit when` or `## Kiedy zrewidować` section"],
});
plCase("a declared heading with nothing under it is empty", { record: plRec({ confirmation: "<!-- uzupełnij -->" }), code: 1, expect: ["empty `## Confirmation` section"] });
plCase("a declared heading still holding a placeholder is not an answer", { record: plRec({ confirmation: "TBD" }), code: 1, expect: ["with the placeholder"] });
plCase("the localized template's own prompt left in place is not an answer", {
  record: plRec({ revisit: "Konkretne sygnały, które unieważniłyby tę decyzję (liczby, skala, zdarzenia)." }),
  code: 1,
  expect: ["still carries the template's prompt text under `## Revisit when`"],
});
plCase("a record copied from the template keeps the declaration on its heading and is read", {
  record: plRec().replace("## Kiedy zrewidować", "## Kiedy zrewidować <!-- standard: Revisit when -->"),
  code: 0,
});
plCase("a declared heading is matched literally, not as a pattern", {
  template: "# BDR\n\n## Potwierdzenie <!-- standard: Confirmation -->\n\nx\n\n## Skąd (i kiedy) wiedzieć, że to był błąd? <!-- standard: Revisit when -->\n\ny\n",
  record: plRec({ revisit: null }) + "## Skąd (i kiedy) wiedzieć, że to był błąd?\n\nGdy mniej niż 5% odbiorców kupi drugi raz.\n",
  stream: "bdr",
  code: 0,
});
check("a declaration in one stream's template does not reach the other stream", {
  files: {
    "docs/decision-records/adr/README.md": adrReadme(row("001", "ADR-001-first.md")),
    "docs/decision-records/adr/ADR-001-first.md": plRec(),
    "docs/decision-records/adr/_template.md": plTemplate,
    "docs/decision-records/bdr/README.md": bdrReadme(row("001", "BDR-001-first.md")),
    "docs/decision-records/bdr/BDR-001-first.md": plRec().replace("# ADR-001", "# BDR-001"),
  },
  code: 1,
  expect: ["bdr/BDR-001-first.md has no `## Revisit when` section"],
});
check("a flat log declares through `_template-<stream>.md`", {
  files: {
    "docs/decision-records/README.md": adrReadme(row("001", "ADR-001-first.md")),
    "docs/decision-records/ADR-001-first.md": plRec(),
    "docs/decision-records/_template-adr.md": plTemplate,
  },
  code: 0,
});

// The shipped skeleton itself, verbatim - a fresh degit must not trip its own guard.
{
  const dir = fixture({});
  mkdirSync(join(dir, "docs/decision-records"), { recursive: true });
  const { code, out } = run(dir, { block: true, root: join(process.cwd(), "standard/docs/decision-records") });
  rmSync(dir, { recursive: true, force: true });
  if (code !== 0) {
    failures++;
    console.error(`  FAIL the shipped adr/bdr skeleton does not trip the guard\n       exit ${code}: ${out.trim()}`);
  } else {
    console.log("  ok    the shipped adr/bdr skeleton does not trip the guard");
  }
}

// This repo's own real, flat docs/decision-records/ - the guard must agree with itself.
{
  const dir = fixture({});
  const { code, out } = run(dir, { block: true, root: join(process.cwd(), "docs/decision-records") });
  rmSync(dir, { recursive: true, force: true });
  if (code !== 0) {
    failures++;
    console.error(`  FAIL this repo's own docs/decision-records/ does not trip the guard\n       exit ${code}: ${out.trim()}`);
  } else {
    console.log("  ok    this repo's own docs/decision-records/ does not trip the guard");
  }
}

console.log();
if (failures) {
  console.error(`decision-records-check-test: ${failures} case(s) failed`);
  process.exit(1);
}
console.log(`decision-records-check-test: OK - ${cases} cases, the index and the directory are cross-checked both ways`);
