#!/usr/bin/env node
// stack-site-test - a stack's site builds with this repository's generator and passes its gate.
//
// Every registered stack is built by tools/docsite.mjs from the stack's own page map, and
// that happens at deploy. The generator once named a page only this repository has as the
// parent of every spec page, and a stack's four specs shipped a dead Back link: green here,
// red there. So the second case puts that line back and requires the gate to go red - a
// fixture that stopped reproducing the defect would otherwise keep passing for good.
//
// The same build is where the generator's own behaviour is asserted: a URL survives inline
// rendering, and an output directory the generator did not write is left alone.
//
// The build runs in a copy, because the generator writes into the tree it reads.
//
// Usage: node tools/stack-site-test.mjs   # exit 1 on any failure
// Zone 1 tooling - never shipped.

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const FIXTURE = join(process.cwd(), "tools/fixtures/stack-site");
const SPEC_PAGE = "site/docs/ownspec-widget-contract.html";
// Written into the copy, not kept in the fixture: a spec.md in this repository's tree is
// held to this repository's spec rules.
const SPEC = "# The widget contract\n\nNo entry in the page map names this page, so every link on it is one the generator chose.\n" +
  "\nA [target](https://example.test/a_b_c*d*e), a bare https://example.test/x_y_z*1*2, and **https://example.test/bold** with _emphasis_, *more* and [a *marked* label](https://example.test/_l_).\n";

const GUARDED_PARENT = /\.\.\.\(PAGES\.some\(\(p\) => p\.out === "how-this-repo-works\.html"\)\s*\? (\{ parent: "how-this-repo-works\.html" \})\s*: \{\}\),/;

let failures = 0;
const check = (label, ok, detail) => {
  if (ok) return console.log(`  ok    ${label}`);
  failures++;
  console.log(`  FAIL  ${label}${detail ? `\n${detail.replace(/^/gm, "        ")}` : ""}`);
};

// Real path: the generator runs only when argv[1] is its own resolved URL, and macOS's temp
// directory is a symlink - through it, the generator exits 0 having written nothing.
const root = realpathSync(mkdtempSync(join(tmpdir(), "stack-site-test-")));

function build(name, generator) {
  const stack = join(root, name, "stack");
  const tools = join(root, name, "tools");
  cpSync(FIXTURE, stack, { recursive: true });
  mkdirSync(join(stack, "specs/widget-contract"), { recursive: true });
  writeFileSync(join(stack, "specs/widget-contract/spec.md"), SPEC);
  // existsSync is all the gate asks of an image.
  for (const image of ["logo-mark.png", "og.png"]) writeFileSync(join(stack, "site", image), "");
  mkdirSync(tools);
  writeFileSync(join(tools, "docsite.mjs"), generator);
  cpSync("tools/site-check.mjs", join(tools, "site-check.mjs"));
  const run = (tool) => {
    const r = spawnSync("node", [join(tools, tool)], { cwd: stack, encoding: "utf8" });
    return { code: r.status, out: `${r.stdout}${r.stderr}` };
  };
  return { stack, generated: run("docsite.mjs"), checked: run("site-check.mjs") };
}

try {
  const source = readFileSync("tools/docsite.mjs", "utf8");

  const good = build("good", source);
  check("the generator builds a stack's site", good.generated.code === 0 && good.generated.out.includes("docsite: generated"), good.generated.out);
  check("the built site passes the gate", good.checked.code === 0, good.checked.out);
  check(
    "the spec nobody listed is a page, and the shared header reached the landing",
    good.generated.out.includes(SPEC_PAGE) && readFileSync(join(good.stack, "site/index.html"), "utf8").includes('class="tb-brand"'),
    good.generated.out,
  );

  const page = readFileSync(join(good.stack, SPEC_PAGE), "utf8");
  check(
    "a URL keeps its underscores and asterisks, as a link target and bare, and emphasis around it still works",
    [
      'href="https://example.test/a_b_c*d*e"',
      "a bare https://example.test/x_y_z*1*2,",
      "<strong>https://example.test/bold</strong>",
      "<em>emphasis</em>, <em>more</em>",
      'href="https://example.test/_l_" target="_blank" rel="noopener noreferrer">a <em>marked</em> label</a>',
    ].every((s) => page.includes(s)),
    page.match(/<p>A <a[^\n]*/)?.[0],
  );

  const sitemap = readFileSync(join(good.stack, "site/docs/sitemap.xml"), "utf8");
  check(
    "a prefixed site's canonical links and sitemap carry its prefix, and the index is its directory",
    readFileSync(join(good.stack, "site/docs/index.html"), "utf8").includes('<link rel="canonical" href="https://example.test/docs/fixture/">') &&
      page.includes('<link rel="canonical" href="https://example.test/docs/fixture/ownspec-widget-contract.html">') &&
      ["fixture/", "docs/fixture/", "docs/fixture/ownspec-widget-contract.html"].every((u) => sitemap.includes(`<loc>https://example.test/${u}</loc>`)),
    sitemap,
  );

  const generate = () => spawnSync("node", [join(root, "good/tools/docsite.mjs")], { cwd: good.stack, encoding: "utf8" });
  const outDir = join(good.stack, "site/docs");
  const stale = join(outDir, "stale.html");
  writeFileSync(stale, "");
  check("a directory the generator wrote is replaced", generate().status === 0 && !existsSync(stale));

  rmSync(outDir, { recursive: true });
  mkdirSync(outDir);
  check("an empty directory is accepted", generate().status === 0);

  rmSync(outDir, { recursive: true });
  mkdirSync(outDir);
  const keep = join(outDir, "notes.md");
  writeFileSync(keep, "mine\n");
  writeFileSync(join(outDir, "README.md"), "# Somebody else's folder\n");
  const refused = generate();
  check(
    "a directory the generator did not write is refused and left whole",
    refused.status === 1 && refused.stderr.includes("refusing to replace site/docs") && readFileSync(keep, "utf8") === "mine\n",
    `${refused.stdout}${refused.stderr}`,
  );

  const broken = source.replace(GUARDED_PARENT, "...$1,");
  check("the parent guard is still where this test removes it", broken !== source, "ownSpecPages() changed shape - update GUARDED_PARENT");
  const bad = build("bad", broken);
  check(
    "a parent page the stack does not have fails the gate, as the dead link it is",
    bad.generated.code === 0 &&
      bad.checked.code === 1 &&
      bad.checked.out.includes(`${SPEC_PAGE}: broken internal link -> /docs/fixture/how-this-repo-works.html`),
    `${bad.generated.out}${bad.checked.out}`,
  );
} finally {
  rmSync(root, { recursive: true, force: true });
}

if (failures) {
  console.log(`\nstack-site-test: FAIL - ${failures} case(s)`);
  process.exit(1);
}
console.log("\nstack-site-test: OK - a stack's site builds and passes, the dead Back link is still caught, URLs survive, and a foreign output directory is refused");
