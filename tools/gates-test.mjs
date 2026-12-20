#!/usr/bin/env node
// gates-test - the gate runner reads its whole list, runs all of it, or says it could not.
//
// `tools/gates.mjs` is what CI runs and what a contributor runs before a push. Its failure
// mode is a parser that quietly reads twenty steps out of twenty-five and reports OK on a
// green subset while the gate it skipped is the one that would have failed. Nothing about
// that looks wrong from the outside, which is why the count is asserted here against the
// list itself rather than against a number written down.
//
// Usage: node tools/gates-test.mjs   # exit 1 on any failure
// Zone 1 tooling - never shipped.

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RUNNER = join(process.cwd(), "tools/gates.mjs");
const GATES = join(process.cwd(), "tools/gates.yml");
const CHECKS = join(process.cwd(), ".github/workflows/checks.yml");

let failures = 0;
const check = (label, ok, detail) => {
  if (ok) {
    console.log(`  ok    ${label}`);
    return;
  }
  failures++;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const list = (workflow) =>
  spawnSync("node", [RUNNER, "--list", ...(workflow ? ["--workflow", workflow] : [])], {
    encoding: "utf8",
  });

const dir = mkdtempSync(join(tmpdir(), "gates-test-"));
const fixture = (name, body) => {
  const path = join(dir, name);
  writeFileSync(path, body);
  return path;
};

try {
  // The real list, counted two ways. The runner's own count has to equal the number of
  // `run:` keys in the file - if a gate is added tomorrow and the parser cannot see it, this
  // is what says so.
  const runKeys = readFileSync(GATES, "utf8").split("\n").filter((l) => /^ +(- )?run:/.test(l)).length;
  const real = list();
  const counted = real.stdout.match(/gates --list: (\d+) step\(s\)/);
  check("the runner reads every run: step in the real list", Number(counted?.[1]) === runKeys, `runner ${counted?.[1]}, list ${runKeys}`);
  check("every gate in the real list is named", !real.stdout.includes("(unnamed step)"));

  // A gate written straight into the workflow is one the local run never sees, and one that
  // a failure before it can hide.
  const ciRuns = readFileSync(CHECKS, "utf8").split("\n").filter((l) => /^ +(- )?run:/.test(l)).map((l) => l.trim());
  check(
    "CI runs the runner, with the pull request's base, and nothing beside it",
    ciRuns.length === 1 && ciRuns[0] === 'run: node tools/gates.mjs --base "${{ github.base_ref }}"',
    ciRuns.join(" | "),
  );

  // One failing gate must not hide the ones after it, and must still fail the run.
  const failing = fixture(
    "failing.yml",
    ["jobs:", "  gates:", "    steps:", "      - name: first", "        run: exit 3", "      - name: second", "        run: echo fine", "      - name: third", "        run: |", "          false", "          echo unreachable", ""].join("\n"),
  );
  for (const github of ["", "true"]) {
    const out = spawnSync("node", [RUNNER, "--workflow", failing], { encoding: "utf8", env: { ...process.env, GITHUB_ACTIONS: github } });
    check(
      `a failing gate leaves every other verdict reported and the run red${github ? ", on GitHub too" : ""}`,
      out.status === 1 && /FAIL {2}first/.test(out.stdout) && /PASS {2}second/.test(out.stdout) && /FAIL {2}third/.test(out.stdout) && out.stdout.includes("FAIL - 2 of 3"),
      `status ${out.status}\n${out.stdout}`,
    );
    check(`a step stops at its own first failing command${github ? ", on GitHub too" : ""}`, !out.stdout.includes("unreachable"));
  }

  // A block scalar and an inline command are both steps; a `uses:` setup action is not.
  const mixed = fixture(
    "mixed.yml",
    [
      "jobs:",
      "  gates:",
      "    steps:",
      "      - uses: actions/checkout@abc",
      "        with:",
      "          fetch-depth: 0",
      "      - name: block",
      "        run: |",
      "          echo one",
      "          echo two",
      "      - name: inline",
      "        run: echo three",
      "",
    ].join("\n"),
  );
  const mixedOut = list(mixed);
  check("a block scalar and an inline run are both read, a uses: step is not", /gates --list: 2 step\(s\)/.test(mixedOut.stdout), mixedOut.stdout.trim());
  check("a block scalar keeps both of its lines", mixedOut.stdout.includes("echo one\necho two"));

  // base_ref is the one expression the runner can supply.
  const based = fixture(
    "based.yml",
    ["jobs:", "  gates:", "    steps:", "      - name: diffed", '        run: guard --base "origin/${{ github.base_ref }}"', ""].join("\n"),
  );
  check("github.base_ref is substituted with the branch name", list(based).stdout.includes('guard --base "origin/main"'));
  const custom = spawnSync("node", [RUNNER, "--list", "--workflow", based, "--base", "release"], { encoding: "utf8" });
  check("--base overrides it", custom.stdout.includes('guard --base "origin/release"'));

  const push = spawnSync("node", [RUNNER, "--list", "--workflow", based, "--base", ""], { encoding: "utf8" });
  check("an empty --base is a push, not a default to main", push.status === 0 && push.stdout.includes('guard --base "origin/"'), push.stderr);

  // The refusals. Each one exits non-zero rather than running a partial list.
  const unknown = fixture(
    "unknown.yml",
    ["jobs:", "  gates:", "    steps:", "      - name: secret", "        run: deploy --token ${{ secrets.TOKEN }}", ""].join("\n"),
  );
  const unknownOut = list(unknown);
  check("an expression the runner cannot supply is refused, not guessed", unknownOut.status === 2 && /secrets\.TOKEN/.test(unknownOut.stderr), `status ${unknownOut.status}`);

  const conditional = fixture(
    "conditional.yml",
    ["jobs:", "  gates:", "    steps:", "      - name: push only", "        if: github.event_name == 'push'", "        run: node tools/thing.mjs", ""].join("\n"),
  );
  const conditionalOut = list(conditional);
  check("a step CI may skip is refused, not run as if it were unconditional", conditionalOut.status === 2 && /conditional/.test(conditionalOut.stderr), `status ${conditionalOut.status}`);

  const unread = fixture(
    "unread.yml",
    ["jobs:", "  gates:", "    steps:", "      - name: read", "        run: echo one", "      - run: echo two", ""].join("\n"),
  );
  const unreadOut = list(unread);
  check("a step written in a shape the parser does not read is refused, not dropped", unreadOut.status === 2 && /2 run: step\(s\) and 1 were read/.test(unreadOut.stderr), `status ${unreadOut.status}`);

  const noSteps = fixture("nosteps.yml", ["jobs:", "  gates:", "    runs-on: ubuntu-24.04", ""].join("\n"));
  const noStepsOut = list(noSteps);
  check("a list with no steps: block is an error, not an empty pass", noStepsOut.status === 2, `status ${noStepsOut.status}`);

  const emptySteps = fixture(
    "empty.yml",
    ["jobs:", "  gates:", "    steps:", "      - uses: actions/checkout@abc", ""].join("\n"),
  );
  const emptyOut = list(emptySteps);
  check("a steps: block holding nothing runnable is an error, not an empty pass", emptyOut.status === 2, `status ${emptyOut.status}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

if (failures) {
  console.log(`\ngates-test: FAIL - ${failures} case(s)`);
  process.exit(1);
}
console.log("\ngates-test: OK - the runner reads its whole list or refuses, and runs all of it");
