#!/usr/bin/env node
// spec-guard-test - drive the shipped coupling guard through real diffs in a
// throwaway git repo.
//
// The guard can be wrong in two directions and only one of them is loud. A false
// positive is visible: it fires, someone argues with it. A false negative is
// silent - a `couples: "shape"` entry that stops noticing a schema change looks
// exactly like a green run, and the capability quietly loses its gate. So every
// case asserts an exit code, and most of them assert the guard still fires.
//
// Usage: node tools/spec-guard-test.mjs   # exit 1 on any failure
// Zone 1 tooling - never shipped.

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const GUARD = join(process.cwd(), "standard/scripts/spec-guard.mjs");
const repo = mkdtempSync(join(tmpdir(), "spec-guard-test-"));
const IDENT = ["-c", "user.name=spec-guard-test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false"];

const git = (...a) => execFileSync("git", ["-C", repo, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const write = (rel, body) => {
  mkdirSync(dirname(join(repo, rel)), { recursive: true });
  writeFileSync(join(repo, rel), body);
};
const json = (o) => `${JSON.stringify(o, null, 2)}\n`;
const rules = (o = {}) => json({ version: 1, rules: [{ id: "a", on: true }], ...o });
// `payments` carries the two glob shapes from the shipped example - a capability whose
// code sits at the top level, and a file directly inside `shared/`. Both were dead:
// `**` was translated without consuming the slash beside it, so they only ever matched
// a path with an extra directory in the middle, and the money path went unguarded.
const MAP = {
  widgets: ["src/**", { glob: "data/*.json", couples: "shape" }],
  payments: ["**/payment/**", "shared/**/payment*"],
};
// Two capabilities inside one domain folder - the sibling that grew out of the first. The
// exclusion is what lets `payment/refunds.ts` belong to `refunds` alone while everything
// else under `payment/` stays with `payments`.
const SPLIT_MAP = {
  ...MAP,
  payments: ["**/payment/**", "!**/payment/refunds*", "shared/**/payment*"],
  refunds: ["**/payment/refunds*"],
};

write("specs/capability-map.json", json(MAP));
write("specs/widgets/spec.md", "# Widgets\n");
write("specs/payments/spec.md", "# Payments\n");
write("src/index.js", "export const widget = 1;\n");
write("data/rules.json", rules());
// A map keyed by data: one hash per shipped file. Its keys arrive and leave with the data.
write("data/hashes.json", json({ version: 1, members: { "one.txt": "aa" } }));
write("payment/index.ts", "export const capture = 1;\n");
write("payment/gateway/capture.ts", "export const gateway = 1;\n");
write("payment/refunds.ts", "export const refund = 1;\n");
write("shared/payment.ts", "export const money = 1;\n");
write("shared/paymob.ts", "export const unrelated = 1;\n");
// Tracked and claimed by nobody - what the unclaimed-code check is for.
write("tooling/build.mjs", "export const build = 1;\n");
git("init", "-q", "-b", "main");
// Most developers ignore node_modules globally, and both `git add` and
// `git ls-files --others --exclude-standard` honour that - which would hide the dependency
// tree the cases below depend on, on their machine but not on CI. Point the excludes file at
// an empty file, inside .git so it is not itself a tracked path the audit has to explain.
write(".git/no-excludes", "");
git("config", "core.excludesFile", join(repo, ".git/no-excludes"));
git("add", "-A");
git(...IDENT, "commit", "-qm", "seed");

const run = (...args) => {
  try {
    return { code: 0, out: execFileSync("node", [GUARD, ...args], { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }) };
  } catch (e) {
    return { code: e.status ?? 1, out: `${e.stdout ?? ""}${e.stderr ?? ""}` };
  }
};

// The sibling capability's own spec directory, minted and removed by the --audit cases that
// need it: leaving it in the seed would make every --audit case above report an orphan spec,
// and creating it in a diff-mode case would read as that capability's spec being touched.
const withRefundsSpec = {
  act: () => write("specs/refunds/spec.md", "# Refunds\n"),
  undo: () => {
    git("reset", "-q");
    rmSync(join(repo, "specs/refunds"), { recursive: true, force: true });
  },
};

// A committed file nobody claims, under a folder whose name is a glob character class -
// the shape of a framework's dynamic route. Committed per case and dropped again, so the
// seed the other cases audit stays as it is.
const SLUG_PAGE = "app/[slug]/page.ts";
const commitSlugPage = () => {
  write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["tooling/**", "shared/paymob.ts"] }));
  write(SLUG_PAGE, "export const page = 1;\n");
  git("add", "-A");
  git(...IDENT, "commit", "-qm", "slug page");
};
const dropSlugPage = () => git("reset", "-q", "--hard", "HEAD~1");

// A change as CI sees it: committed on a branch and diffed against main. `seed` lands on main
// first, for a case that needs something the shared seed does not carry.
const onBranch = (change, seed) => ({
  args: ["--base", "main"],
  act: () => {
    if (seed) {
      seed();
      git("add", "-A");
      git(...IDENT, "commit", "-qm", "case seed");
    }
    git("checkout", "-q", "-b", "case");
    change();
    git("add", "-A");
    git(...IDENT, "commit", "-qm", "case change");
  },
  undo: () => {
    git("checkout", "-q", "main");
    git("branch", "-q", "-D", "case");
    if (seed) git("reset", "-q", "--hard", "HEAD~1");
  },
});
const editCapture = () => write("payment/index.ts", "export const capture = 2;\n");
const UNCLAIMED = ["tooling/**", "shared/paymob.ts"];

// fires = the guard must block (exit 1 under --block); passes = it must not.
const CASES = [
  { name: "a data addition does not couple", fires: false, says: "changed as data", act: () => write("data/rules.json", json({ version: 1, rules: [{ id: "a", on: true }, { id: "b", on: false }] })) },
  { name: "a value edit does not couple", fires: false, act: () => write("data/rules.json", json({ version: 1, rules: [{ id: "a", on: false }] })) },
  { name: "a new key inside an entry couples", fires: true, act: () => write("data/rules.json", json({ version: 1, rules: [{ id: "a", on: true, mode: "x" }] })) },
  { name: "a dropped key couples", fires: true, act: () => write("data/rules.json", json({ version: 1, rules: [{ id: "a" }] })) },
  { name: "a new top-level key couples", fires: true, act: () => write("data/rules.json", rules({ mode: "x" })) },
  { name: "a file with no earlier version couples", fires: true, act: () => write("data/extra.json", rules()), undo: () => rmSync(join(repo, "data/extra.json")) },
  { name: "unparseable json couples", fires: true, act: () => write("data/rules.json", "{") },
  { name: "code without its spec fires", fires: true, act: () => write("src/index.js", "export const widget = 2;\n") },
  { name: "code with its spec passes", fires: false, act: () => { write("src/index.js", "export const widget = 3;\n"); write("specs/widgets/spec.md", "# Widgets\n\nA widget is 3.\n"); } },
  { name: "a staged data addition does not couple", fires: false, args: ["--staged"], says: "changed as data", act: () => { write("data/rules.json", json({ version: 1, rules: [{ id: "a", on: true }, { id: "c", on: true }] })); git("add", "-A"); }, undo: () => git("reset", "-q") },
  { name: "an unusable map entry stops the guard", fires: true, says: "unusable entry", act: () => write("specs/capability-map.json", json({ widgets: [{ couples: "shape" }] })) },

  // A map keyed by data - a hash per shipped file, a rate per locale - grows keys as the data
  // grows. Without `dataKeys` every such addition reads as a schema change, which is the exact
  // failure `couples: "shape"` was introduced to end. Found when a manifest entry for a
  // directory added one hash key per member and the guard demanded a spec for it.
  {
    name: "a key added under a declared data path does not couple",
    fires: false,
    says: "changed as data",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, widgets: ["src/**", { glob: "data/*.json", couples: "shape", dataKeys: ["members"] }] }));
      write("data/hashes.json", json({ version: 1, members: { "one.txt": "aa", "two.txt": "bb" } }));
    },
  },
  {
    name: "a key added outside the declared data path still couples",
    fires: true,
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, widgets: ["src/**", { glob: "data/*.json", couples: "shape", dataKeys: ["members"] }] }));
      write("data/hashes.json", json({ version: 1, members: { "one.txt": "aa" }, mode: "x" }));
    },
  },
  {
    name: "the declared data path itself disappearing still couples",
    fires: true,
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, widgets: ["src/**", { glob: "data/*.json", couples: "shape", dataKeys: ["members"] }] }));
      write("data/hashes.json", json({ version: 1 }));
    },
  },
  {
    name: "dataKeys on a content-coupled entry is refused",
    fires: true,
    says: "only means something where the key shape is the contract",
    act: () => write("specs/capability-map.json", json({ ...MAP, widgets: [{ glob: "src/**", dataKeys: ["members"] }] })),
  },
  {
    name: "dataKeys that is not a list of key paths is refused",
    fires: true,
    says: "must be a list of key paths",
    act: () => write("specs/capability-map.json", json({ ...MAP, widgets: ["src/**", { glob: "data/*.json", couples: "shape", dataKeys: "members" }] })),
  },

  // The glob shapes the shipped example leads with. Before the shared translator each
  // of these passed: `spec-guard: OK` on a change to a money path with no spec edit.
  { name: "a capability directory at the top level matches `**/payment/**`", fires: true, act: () => write("payment/index.ts", "export const capture = 2;\n") },
  { name: "a file nested deeper under the same glob matches", fires: true, act: () => write("payment/gateway/capture.ts", "export const gateway = 2;\n") },
  { name: "`shared/**/payment*` matches a file directly inside shared", fires: true, act: () => write("shared/payment.ts", "export const money = 2;\n") },
  { name: "a neighbour that only starts like the glob does not match", fires: false, act: () => write("shared/paymob.ts", "export const unrelated = 2;\n") },

  // --audit: the map is what makes the guard mean anything, and it can rot in four ways.
  {
    name: "--audit reports a glob that matches no file",
    fires: true,
    args: ["--audit"],
    says: "watching nothing",
    act: () => write("specs/capability-map.json", json({ ...MAP, widgets: ["src/**", "moved-away/**"] })),
  },
  {
    name: "--audit reports a map entry whose capability has no spec",
    fires: true,
    args: ["--audit"],
    says: "no spec",
    act: () => write("specs/capability-map.json", json({ ...MAP, checkout: ["src/**"] })),
  },
  {
    name: "--audit says so when the unclaimed-code check is off",
    fires: false,
    args: ["--audit"],
    says: "unclaimed-code check is OFF",
    act: () => {},
  },
  {
    name: "--audit reports code that belongs to no capability once $unclaimed is declared",
    fires: true,
    args: ["--audit"],
    says: "tooling/build.mjs",
    act: () => write("specs/capability-map.json", json({ ...MAP, $unclaimed: [] })),
  },
  {
    name: "--audit passes when that code is declared unclaimed",
    fires: false,
    args: ["--audit"],
    says: "each claimed by a capability or declared unclaimed",
    act: () => write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["tooling/**", "shared/paymob.ts"] })),
  },
  // git quotes a non-ASCII path by default, and the quoted string matches no glob - so
  // --audit reported such a file as unclaimed no matter what the map said, with no glob an
  // author could write to claim it. Found on caddyserver/caddy, whose test data includes a
  // file named in Arabic. Both directions: a covering glob must claim it, and removing the
  // glob must bring the complaint back.
  {
    name: "--audit claims a non-ASCII filename that a glob covers",
    fires: false,
    args: ["--audit"],
    says: "each claimed by a capability or declared unclaimed",
    act: () => {
      write("tooling/\u0645\u0644\u0641.txt", "arabic filename\n");
      git("add", "-A");
      write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["tooling/**", "shared/paymob.ts"] }));
    },
    undo: () => {
      git("rm", "-q", "-f", "tooling/\u0645\u0644\u0641.txt");
      git("reset", "-q");
    },
  },
  {
    name: "--audit still reports a non-ASCII filename no glob covers",
    fires: true,
    args: ["--audit"],
    says: "\u0645\u0644\u0641.txt",
    act: () => {
      write("tooling/\u0645\u0644\u0641.txt", "arabic filename\n");
      git("add", "-A");
      write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["tooling/build.mjs", "shared/paymob.ts"] }));
    },
    undo: () => {
      git("rm", "-q", "-f", "tooling/\u0645\u0644\u0641.txt");
      git("reset", "-q");
    },
  },
  {
    name: "$unclaimed is metadata, not a capability whose spec can never be touched",
    fires: false,
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["tooling/**", "shared/paymob.ts"] }));
      write("tooling/build.mjs", "export const build = 2;\n");
    },
  },
  {
    name: "an unknown $ key is refused instead of silently exempting nothing",
    fires: true,
    says: "unknown metadata key",
    act: () => write("specs/capability-map.json", json({ ...MAP, $unclaimd: ["tooling/**"] })),
  },
  // A capability whose code is in a repository this one does not own. Without vocabulary
  // for it the author's only moves were a glob matching nothing (reported, correctly, as a
  // guard watching an empty set) or no map entry at all (reported as an orphan spec) - so
  // the map was wrong about a real shape, and being wrong in a way you have to route around
  // is how a map stops being maintained. The hatch is bounded by its reason and is printed
  // on every run, so it cannot widen quietly.
  {
    name: "a capability bound to a repository this one does not own passes, and is named out loud",
    fires: false,
    args: ["--audit"],
    says: "bound to bazelbuild/rules_go, a repository this one does not own",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["*", "tooling/**", "shared/paymob.ts"], "rules-go": [{ external: "bazelbuild/rules_go", reason: "the Go rule implementations live in a satellite repo" }] }));
      write("specs/rules-go/spec.md", "# Go rules\n");
    },
    undo: () => rmSync(join(repo, "specs/rules-go"), { recursive: true, force: true }),
  },
  {
    name: "an external binding is not reported as a glob watching nothing",
    fires: false,
    args: ["--audit"],
    says: "1 external binding(s) not enforced here",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["*", "tooling/**", "shared/paymob.ts"], "rules-go": [{ external: "bazelbuild/rules_go", reason: "the Go rule implementations live in a satellite repo" }] }));
      write("specs/rules-go/spec.md", "# Go rules\n");
    },
    undo: () => rmSync(join(repo, "specs/rules-go"), { recursive: true, force: true }),
  },
  {
    name: "an external binding with no reason is refused, not treated as a quiet exemption",
    fires: true,
    says: "carries no reason",
    act: () => write("specs/capability-map.json", json({ ...MAP, "rules-go": [{ external: "bazelbuild/rules_go" }] })),
  },
  {
    name: "an external binding still needs a spec here - the capability is this repo's, only its code is not",
    fires: true,
    args: ["--audit"],
    says: "no spec",
    act: () => write("specs/capability-map.json", json({ ...MAP, "rules-go": [{ external: "bazelbuild/rules_go", reason: "the Go rule implementations live in a satellite repo" }] })),
  },
  {
    name: "a capability that also owns code here keeps coupling on that code",
    fires: true,
    says: "code changed in these capabilities without a spec update",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, widgets: ["src/**", { external: "acme/widget-sdk", reason: "the renderer is a vendor SDK" }] }));
      write("src/index.js", "export const widget = 4;\n");
    },
  },
  {
    name: "code the external binding names is not claimed by it - a repo path is not a glob",
    fires: true,
    args: ["--audit"],
    says: "tooling/build.mjs",
    act: () => write("specs/capability-map.json", json({ ...MAP, $unclaimed: [], widgets: ["src/**", { external: "acme/widget-sdk", reason: "the renderer is a vendor SDK" }] })),
  },

  // --audit before `git add`. The audit used to read the tracked list and fall back to the
  // filesystem only when git listed nothing at all, so any repo with one tracked spec made
  // new directories invisible: OK locally, failing in CI on the same tree, the moment the
  // author staged it. The last three cases in this group are the other direction - what must
  // not start failing now that untracked files are in scope.
  {
    name: "--audit sees a capability directory that is not staged yet",
    fires: true,
    args: ["--audit"],
    says: "specs/checkout/",
    act: () => write("specs/checkout/spec.md", "# Checkout\n"),
    undo: () => rmSync(join(repo, "specs/checkout"), { recursive: true, force: true }),
  },
  {
    name: "--audit gives that same answer once the directory is staged",
    fires: true,
    args: ["--audit"],
    says: "specs/checkout/",
    act: () => {
      write("specs/checkout/spec.md", "# Checkout\n");
      git("add", "-A");
    },
    undo: () => {
      git("reset", "-q");
      rmSync(join(repo, "specs/checkout"), { recursive: true, force: true });
    },
  },
  {
    name: "--audit reports untracked code that belongs to no capability",
    fires: true,
    args: ["--audit"],
    says: "scripts/deploy.mjs",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["*", "tooling/**", "shared/paymob.ts"] }));
      write("scripts/deploy.mjs", "export const deploy = 1;\n");
    },
    undo: () => rmSync(join(repo, "scripts"), { recursive: true, force: true }),
  },
  {
    name: "untracked code inside a capability's globs is claimed, not unclaimed",
    fires: false,
    args: ["--audit"],
    says: "each claimed by a capability or declared unclaimed",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["*", "tooling/**", "shared/paymob.ts"] }));
      write("src/new-widget.js", "export const widget = 9;\n");
    },
    undo: () => rmSync(join(repo, "src/new-widget.js")),
  },
  {
    name: "ignored build output is not code nobody claims",
    fires: false,
    args: ["--audit"],
    says: "each claimed by a capability or declared unclaimed",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["*", "tooling/**", "shared/paymob.ts"] }));
      write(".gitignore", "build/\n");
      write("build/out.js", "export const built = 1;\n");
    },
    undo: () => {
      rmSync(join(repo, "build"), { recursive: true, force: true });
      rmSync(join(repo, ".gitignore"));
    },
  },
  {
    name: "a glob whose only matches are untracked is not a guard watching nothing",
    fires: false,
    args: ["--audit"],
    says: "all matching",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, deploys: ["deploy/**"], $unclaimed: ["*", "tooling/**", "shared/paymob.ts"] }));
      write("specs/deploys/spec.md", "# Deploys\n");
      write("deploy/run.sh", "echo deploy\n");
    },
    undo: () => {
      rmSync(join(repo, "specs/deploys"), { recursive: true, force: true });
      rmSync(join(repo, "deploy"), { recursive: true, force: true });
    },
  },
  {
    // The spec template tells a retiring capability to keep its map entry: the code is
    // gone, the spec stays as the record, and dropping the entry would make the spec
    // read as an orphan instead. Its globs match nothing by design.
    name: "--audit leaves a retired capability's now-empty globs alone",
    fires: false,
    args: ["--audit"],
    says: "1 retired",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, legacy: ["legacy/**"] }));
      write("specs/legacy/spec.md", "# Legacy\n\n**Status:** retired\n");
      git("add", "-A");
    },
    undo: () => {
      git("reset", "-q");
      rmSync(join(repo, "specs/legacy"), { recursive: true, force: true });
    },
  },

  // Exclusions: two capabilities in one domain folder. Without them the map could only say
  // "the whole folder" - every edit demanding both specs - or hand-enumerate the files that
  // are left, which goes stale in silence the moment one is added.
  {
    name: "an exclusion hands one file inside a claimed folder to its sibling",
    fires: true,
    says: "- refunds ",
    never: "- payments ",
    act: () => {
      write("specs/capability-map.json", json(SPLIT_MAP));
      write("payment/refunds.ts", "export const refund = 2;\n");
    },
  },
  {
    name: "the excluded file's neighbours still couple to the folder's capability",
    fires: true,
    says: "- payments ",
    never: "- refunds ",
    act: () => {
      write("specs/capability-map.json", json(SPLIT_MAP));
      write("payment/index.ts", "export const capture = 2;\n");
    },
  },
  {
    name: "editing the excluded file with its own spec passes",
    fires: false,
    act: () => {
      withRefundsSpec.act();
      write("specs/capability-map.json", json(SPLIT_MAP));
      write("payment/refunds.ts", "export const refund = 3;\n");
      write("specs/refunds/spec.md", "# Refunds\n\nA refund returns a capture.\n");
      git("add", "-A");
    },
    undo: withRefundsSpec.undo,
  },
  {
    name: "--audit accepts the split - every file still claimed by exactly one capability",
    fires: false,
    args: ["--audit"],
    says: "each claimed by a capability or declared unclaimed",
    act: () => {
      withRefundsSpec.act();
      write("specs/capability-map.json", json({ ...SPLIT_MAP, $unclaimed: ["tooling/**", "shared/paymob.ts"] }));
      git("add", "-A");
    },
    undo: withRefundsSpec.undo,
  },
  {
    // The silent way an exclusion rots: the sibling's file is renamed, the exclusion stops
    // matching, and the folder's capability quietly claims it back.
    name: "--audit reports an exclusion that holds nothing back",
    fires: true,
    args: ["--audit"],
    says: "the exclusion holds nothing back",
    act: () => {
      withRefundsSpec.act();
      write("specs/capability-map.json", json({ ...SPLIT_MAP, payments: ["**/payment/**", "!**/payment/rebates*", "shared/**/payment*"] }));
      git("add", "-A");
    },
    undo: withRefundsSpec.undo,
  },
  {
    // An exclusion may hand a file over; it may not make one disappear.
    name: "--audit reports a file an exclusion handed to nobody",
    fires: true,
    args: ["--audit"],
    says: "payment/refunds.ts",
    act: () =>
      write(
        "specs/capability-map.json",
        json({ ...MAP, payments: ["**/payment/**", "!**/payment/refunds*", "shared/**/payment*"], $unclaimed: ["tooling/**", "shared/paymob.ts"] }),
      ),
  },
  {
    name: "a capability of nothing but exclusions is refused",
    fires: true,
    says: "only exclusions",
    act: () => write("specs/capability-map.json", json({ ...MAP, widgets: ["!src/**"] })),
  },
  {
    name: "an exclusion written as an object is refused, not silently given a coupling mode",
    fires: true,
    says: "exclusion written as an object",
    act: () => write("specs/capability-map.json", json({ ...MAP, widgets: ["src/**", { glob: "!src/vendor/**", couples: "shape" }] })),
  },
  {
    name: "a bare `!` is refused",
    fires: true,
    says: "empty exclusion",
    act: () => write("specs/capability-map.json", json({ ...MAP, widgets: ["src/**", "!"] })),
  },

  // Code the map does not describe at all. The per-capability loop can only fire on a file
  // some glob matches, so a capability built where its globs do not look changed with
  // `spec-guard: OK` - and the diff run is the only spec-guard the manifest ships as a gate.
  {
    name: "a capability implemented where its globs do not look is reported instead of passing",
    fires: true,
    says: "belong to no capability",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, widgets: ["src/widgets/**"], $unclaimed: ["tooling/**", "shared/paymob.ts"] }));
      write("services/widget-sync.js", "export const sync = 1;\n");
    },
    undo: () => rmSync(join(repo, "services"), { recursive: true, force: true }),
  },
  {
    name: "the same file couples to its capability once the map binds where the code is",
    fires: true,
    says: "- widgets ",
    never: "belong to no capability",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, widgets: ["src/**", "services/widget-*.js"], $unclaimed: ["tooling/**", "shared/paymob.ts"] }));
      write("services/widget-sync.js", "export const sync = 1;\n");
    },
    undo: () => rmSync(join(repo, "services"), { recursive: true, force: true }),
  },
  {
    // Without `$unclaimed` the map never claimed to cover everything, so the guard has no
    // basis to call anything unclaimed - the same rule --audit already applies.
    name: "the unclaimed-code check stays off in a map that declares no $unclaimed",
    fires: false,
    act: () => write("services/widget-sync.js", "export const sync = 1;\n"),
    undo: () => rmSync(join(repo, "services"), { recursive: true, force: true }),
  },
  {
    // Deleting unclaimed code is the change that FIXES the map, so blocking it would leave
    // the author with a failing guard and nothing to do about it.
    name: "deleting a file nobody claimed is not reported as unclaimed change",
    fires: false,
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["shared/paymob.ts"] }));
      rmSync(join(repo, "tooling/build.mjs"));
    },
  },
  // The two git-reading modes, on a path holding a glob character. `git show <rev>:<path>`
  // for a blob that does not exist falls back to a pathspec and exits 0, so the deletion
  // read as a present file and was reported as unclaimed change.
  {
    name: "--staged: deleting an unclaimed file under a [bracketed] folder is not unclaimed change",
    fires: false,
    args: ["--staged"],
    act: () => {
      commitSlugPage();
      git("rm", "-q", SLUG_PAGE);
    },
    undo: dropSlugPage,
  },
  {
    name: "--base: the same deletion on a branch is not unclaimed change either",
    fires: false,
    args: ["--base", "main"],
    act: () => {
      commitSlugPage();
      git("checkout", "-q", "-b", "slug-delete");
      git("rm", "-q", SLUG_PAGE);
      git(...IDENT, "commit", "-qm", "delete slug page");
    },
    undo: () => {
      git("checkout", "-q", "main");
      git("branch", "-q", "-D", "slug-delete");
      dropSlugPage();
    },
  },
  {
    name: "--staged: editing that file still is unclaimed change",
    fires: true,
    args: ["--staged"],
    says: SLUG_PAGE,
    act: () => {
      commitSlugPage();
      write(SLUG_PAGE, "export const page = 2;\n");
      git("add", SLUG_PAGE);
    },
    undo: dropSlugPage,
  },
  {
    name: "editing that same file still is",
    fires: true,
    says: "tooling/build.mjs",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["shared/paymob.ts"] }));
      write("tooling/build.mjs", "export const build = 2;\n");
    },
  },
  {
    name: "an exclusion in $unclaimed is refused - it has no claim to narrow",
    fires: true,
    says: "$unclaimed",
    act: () => write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["tooling/**", "!tooling/build.mjs"] })),
  },
  {
    name: "a non-string in $unclaimed is refused",
    fires: true,
    says: "must be a glob string",
    act: () => write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["tooling/**", { glob: "shared/**" }] })),
  },
  // A committed (or simply unignored) dependency tree is not this repo's code. The audit's
  // filesystem walk always skipped it; every list that came from git did not, so a repo with
  // no .gitignore had `**/payment/**` matching `node_modules/<pkg>/payment/…` and a
  // dependency bump blocked the PR for a capability nobody touched.
  {
    name: "a dependency tree does not trip a capability's glob",
    fires: false,
    says: "committed dependency tree",
    act: () => write("node_modules/some-pkg/payment/index.js", "module.exports = 1;\n"),
    undo: () => rmSync(join(repo, "node_modules"), { recursive: true, force: true }),
  },
  {
    // The other direction: only a whole path segment is a dependency tree. A real source
    // file whose name merely begins the same way is this repo's code and still couples.
    name: "a path that only starts like a dependency directory still couples",
    fires: true,
    act: () => write("payment/node_modules_shim.ts", "export const shim = 1;\n"),
    undo: () => rmSync(join(repo, "payment/node_modules_shim.ts"), { force: true }),
  },
  {
    name: "--audit does not read a dependency tree as code nobody claims",
    fires: false,
    args: ["--audit"],
    says: "each claimed by a capability or declared unclaimed",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, $unclaimed: ["tooling/**", "shared/paymob.ts"] }));
      write("node_modules/some-pkg/index.js", "module.exports = 1;\n");
      git("add", "-A");
    },
    undo: () => {
      git("reset", "-q");
      rmSync(join(repo, "node_modules"), { recursive: true, force: true });
    },
  },

  // Code that leaves a capability. Rename detection listed a moved file under its new path
  // only, so the capability it left was never asked for anything.
  {
    name: "--base: a file moved into another capability still couples to the one it left",
    fires: true,
    says: "- payments ",
    never: "- widgets ",
    ...onBranch(() => {
      git("mv", "payment/index.ts", "src/capture.ts");
      write("specs/widgets/spec.md", "# Widgets\n\nA widget captures.\n");
    }),
  },
  {
    name: "--staged: the same move couples too",
    fires: true,
    args: ["--staged"],
    says: "- payments ",
    act: () => git("mv", "payment/index.ts", "tooling/capture.ts"),
    undo: () => git("reset", "-q", "--hard"),
  },
  {
    name: "the same move with both specs updated passes",
    fires: false,
    ...onBranch(() => {
      git("mv", "payment/index.ts", "src/capture.ts");
      write("specs/widgets/spec.md", "# Widgets\n\nA widget captures.\n");
      write("specs/payments/spec.md", "# Payments\n\nCapture moved to widgets.\n");
    }),
  },

  // What counts as updating the spec: any path under specs/<cap>/ used to.
  {
    name: "a plan.md beside the spec is not a spec update",
    fires: true,
    says: "- payments ",
    ...onBranch(() => {
      editCapture();
      write("specs/payments/plan.md", "# Plan\n\nCapture twice.\n");
    }),
  },
  {
    name: "a stray new markdown file beside the spec is not a spec update",
    fires: true,
    says: "- payments ",
    ...onBranch(() => {
      editCapture();
      write("specs/payments/notes.md", "# Notes\n\nCapture twice.\n");
    }),
  },
  {
    name: "deleting the spec is not a spec update",
    fires: true,
    says: "- payments ",
    ...onBranch(() => {
      editCapture();
      git("rm", "-q", "specs/payments/spec.md");
    }),
  },
  {
    name: "a blank line appended to the spec is not a spec update",
    fires: true,
    says: "- payments ",
    ...onBranch(() => {
      editCapture();
      write("specs/payments/spec.md", "# Payments\n\n");
    }),
  },
  {
    name: "an edit to a named sub-spec the capability already had is a spec update",
    fires: false,
    ...onBranch(
      () => {
        editCapture();
        write("specs/payments/capture.md", "# Capture\n\nCapture runs twice.\n");
      },
      () => write("specs/payments/capture.md", "# Capture\n"),
    ),
  },
  {
    name: "a capability minted with its code passes",
    fires: false,
    ...onBranch(() => {
      write("specs/capability-map.json", json({ ...MAP, rates: ["rates/**"] }));
      write("rates/index.ts", "export const rate = 1;\n");
      write("specs/rates/spec.md", "# Rates\n");
    }),
  },

  // The map is edited in the change it judges.
  {
    name: "an exclusion and an $unclaimed entry added beside the edit they cover do not release it",
    fires: true,
    says: "stopped claiming code in the same change",
    ...onBranch(() => {
      write("specs/capability-map.json", json({ ...MAP, payments: ["**/payment/**", "!payment/index.ts", "shared/**/payment*"], $unclaimed: [...UNCLAIMED, "payment/index.ts"] }));
      editCapture();
    }),
  },
  {
    name: "the same exclusion is caught in the working tree, before a commit",
    fires: true,
    says: "stopped claiming code in the same change",
    act: () => {
      write("specs/capability-map.json", json({ ...MAP, payments: ["**/payment/**", "!payment/index.ts", "shared/**/payment*"] }));
      editCapture();
    },
  },
  {
    name: "a glob repointed beside the edit it used to cover does not release it",
    fires: true,
    says: "payment/index.ts",
    ...onBranch(() => {
      write("specs/capability-map.json", json({ ...MAP, payments: ["shared/**/payment*"] }));
      editCapture();
    }),
  },
  {
    name: "the same narrowing passes once the spec says where the behaviour went",
    fires: false,
    ...onBranch(() => {
      write("specs/capability-map.json", json({ ...MAP, payments: ["**/payment/**", "!payment/index.ts", "shared/**/payment*"] }));
      editCapture();
      write("specs/payments/spec.md", "# Payments\n\nCapture is build tooling now.\n");
    }),
  },
  {
    name: "narrowing the map without touching the code it covers passes",
    fires: false,
    ...onBranch(() => write("specs/capability-map.json", json({ ...MAP, payments: ["**/payment/**", "!payment/index.ts", "shared/**/payment*"] }))),
  },
  {
    name: "an exclusion already on the base branch holds",
    fires: false,
    ...onBranch(editCapture, () => write("specs/capability-map.json", json({ ...MAP, payments: ["**/payment/**", "!payment/index.ts", "shared/**/payment*"] }))),
  },
  {
    name: "a capability renamed whole, map key and folder and code, passes",
    fires: false,
    ...onBranch(() => {
      write("specs/capability-map.json", json({ "ui-widgets": ["ui/**", { glob: "data/*.json", couples: "shape" }], payments: MAP.payments }));
      git("mv", "specs/widgets", "specs/ui-widgets");
      git("mv", "src", "ui");
    }),
  },
  {
    name: "a capability removed whole, map entry and spec and code, passes",
    fires: false,
    ...onBranch(() => {
      write("specs/capability-map.json", json({ payments: MAP.payments }));
      git("rm", "-rq", "specs/widgets", "src", "data");
    }),
  },
];

let failures = 0;
for (const c of CASES) {
  c.act();
  const { code, out } = run(...(c.args ?? []), "--block");
  const want = c.fires ? 1 : 0;
  if (code !== want) {
    failures++;
    console.log(`  FAIL  ${c.name} - expected exit ${want}, got ${code}\n${out.replace(/^/gm, "        ")}`);
  } else if (c.says && !out.includes(c.says)) {
    failures++;
    console.log(`  FAIL  ${c.name} - exit ${code} is right but the output never says "${c.says}"`);
  } else if (c.never && out.includes(c.never)) {
    // Firing is not enough when the point of the case is WHICH capability fired: an
    // exclusion that changed nothing still exits 1, on the sibling it was meant to release.
    failures++;
    console.log(`  FAIL  ${c.name} - exit ${code} is right but the output also says "${c.never}"\n${out.replace(/^/gm, "        ")}`);
  } else {
    console.log(`  ok    ${c.name}`);
  }
  c.undo?.();
  git("checkout", "--", ".");
}

rmSync(repo, { recursive: true, force: true });

if (failures) {
  console.log(`\nspec-guard-test: FAIL - ${failures} of ${CASES.length} cases`);
  process.exit(1);
}
console.log(`\nspec-guard-test: OK - ${CASES.length} cases, the guard fires where it must`);
