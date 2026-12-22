#!/usr/bin/env node
// elicitation-guard-test - the guard prints only when it refuses, so a broken one is silent.
//
// Silence is the failure mode that matters here. A guard that has stopped refusing looks
// exactly like a guard with nothing to refuse, and the standard already lost months to a
// check that passed because it was measuring nothing. These cases assert both answers:
// what must be refused, and what must not be, including a path that merely resembles a
// gated one.
//
// It scores the same way verifyAgentGuards.sh scores the bash guards, and for the same
// reason: a refusal is well-formed deny JSON on stdout with exit 0. Judging by exit code
// alone would read a crashed guard as a refusal, which is how a dead guard keeps passing
// its own test.
//
// Usage: node tools/elicitation-guard-test.mjs
// Zone 1 tooling - never shipped.

import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";

const GUARD = "standard/.claude/hooks/elicitation-guard.mjs";
const dir = mkdtempSync(join(tmpdir(), "elicit-"));

// What came back for one call. The default is the shape an answered card really has: one
// `"question"="answer"` pair per question put.
const ANSWERED_CARD = (input) => ({ content: `The user answered: ${input.questions.map((q) => `"${q.question}"="yes"`).join(", ")}` });
const REJECTED_CARD = () => ({ is_error: true, content: "The user doesn't want to proceed with this tool use. The tool use was rejected." });

const transcript = (name, inputs, reply = ANSWERED_CARD) => {
  const p = join(dir, `${name}.jsonl`);
  const uses = inputs.map((input, n) => ({ type: "tool_use", id: `${name}-${n}`, name: "AskUserQuestion", input }));
  const results = reply ? uses.map((u) => ({ type: "tool_result", tool_use_id: u.id, ...reply(u.input) })) : [];
  writeFileSync(p, [
    { message: { role: "assistant", content: uses } },
    ...(results.length ? [{ message: { role: "user", content: results } }] : []),
  ].map((l) => JSON.stringify(l)).join("\n") + "\n");
  return p;
};

const withAsked = (name, ids, reply) =>
  transcript(name, ids.map((id) => ({ metadata: { source: id }, questions: [{ header: "asked", question: "?" }] })), reply);

// The two shapes the id may arrive in besides one-call-per-point above: a single call that
// puts several questions and lists every id in metadata.source, and the bracketed header every
// transcript before 1.0.4 carries - an adopted repo on an older skill still sends that one.
const withOneCall = (name, ids, reply) =>
  transcript(name, [{ metadata: { source: ids.join(" ") }, questions: ids.map((_, n) => ({ header: "asked", question: `question ${n}?` })) }], reply);
const withLegacyHeader = (name, ids) =>
  transcript(name, ids.map((id) => ({ questions: [{ header: `[${id}] asked`, question: "?" }] })));

// A second repository, because an adoption is driven from a checkout of the standard and
// writes into a different tree - so the move it runs names a path this repository knows
// nothing about. Asking git here about a path over there answers "untracked" for everything,
// which is the answer that waves the whole rename through.
const OTHER = mkdtempSync(join(tmpdir(), "target-"));
const inOther = (...args) =>
  spawnSync("git", ["-C", OTHER, "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { encoding: "utf8" });
inOther("init", "-q");
writeFileSync(join(OTHER, "PRODUCT.md"), "# theirs\n");
inOther("add", "-A");
inOther("commit", "-q", "--no-verify", "-m", "the target repository's own work");

const ALLOW = "allow", DENY = "DENY";

// The cases below describe a repository that has been adopted, so they run in one rather than
// in this checkout. The difference is not cosmetic: the guard reads which side of an adoption
// it is on from the tree's own shape, and this repository is the other side - it carries the
// shipped tree under standard/, so its own writes are its own business and every refusal
// asserted below would read as a pass-through.
const ADOPTED = mkdtempSync(join(tmpdir(), "adopted-"));
{
  mkdirSync(join(ADOPTED, ".claude/elicitation"), { recursive: true });
  mkdirSync(join(ADOPTED, "docs"), { recursive: true });
  copyFileSync(resolve("standard/.claude/elicitation/points.json"), join(ADOPTED, ".claude/elicitation/points.json"));
  writeFileSync(join(ADOPTED, "VERSION"), "1.0.0\n");
  const git = (...a) => spawnSync("git", ["-C", ADOPTED, "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8" });
  git("init", "-q");
  git("add", "-A");
  git("commit", "-q", "--no-verify", "-m", "what this repository had before the adoption");
}

// Mirrors verifyAgentGuards.sh's score(): nonzero exit or anything on stderr is BROKEN,
// empty stdout is allow, and only a well-formed deny verdict counts as a refusal.
function score(call) {
  const run = spawnSync("node", [resolve(GUARD)], { input: JSON.stringify(call), encoding: "utf8", cwd: ADOPTED });
  if (run.status !== 0) return `BROKEN:exit ${run.status}`;
  if (run.stderr.trim()) return `BROKEN:stderr ${run.stderr.trim().split("\n")[0]}`;
  if (!run.stdout.trim()) return ALLOW;
  let parsed;
  try { parsed = JSON.parse(run.stdout); } catch { return `BROKEN:stdout is not JSON: ${run.stdout.slice(0, 80)}`; }
  const out = parsed.hookSpecificOutput || {};
  if (out.permissionDecision !== "deny") return `BROKEN:output is not a deny verdict: ${run.stdout.slice(0, 80)}`;
  if (!out.permissionDecisionReason) return "BROKEN:deny with no reason - the message IS the remedy";
  return DENY;
}

const CASES = [
  ["a path nothing gates is none of this guard's business", { tool_name: "Write", tool_input: { file_path: "src/index.ts" } }, ALLOW],
  ["a shell command that moves nothing is none of its business", { tool_name: "Bash", tool_input: { command: "ls" } }, ALLOW],
  ["personas with no transcript fails closed", { tool_name: "Write", tool_input: { file_path: "docs/personas.md" } }, DENY],
  ["personas after its own question is allowed", { tool_name: "Write", tool_input: { file_path: "docs/personas.md" }, transcript_path: withAsked("personas", ["adopt.personas"]) }, ALLOW],
  ["personas after somebody else's question is still refused", { tool_name: "Write", tool_input: { file_path: "docs/personas.md" }, transcript_path: withAsked("other", ["adopt.guards"]) }, DENY],
  ["personas asked in one call beside other points is allowed", { tool_name: "Write", tool_input: { file_path: "docs/personas.md" }, transcript_path: withOneCall("bundled", ["adopt.intent", "adopt.personas"]) }, ALLOW],
  ["personas asked with the id in the header, as before 1.0.4, is still allowed", { tool_name: "Write", tool_input: { file_path: "docs/personas.md" }, transcript_path: withLegacyHeader("legacy", ["adopt.personas"]) }, ALLOW],
  // Asking is not being answered. Each of these put the right question and got nothing back.
  ...[
    ["a question the person rejected", withAsked("rejected", ["adopt.personas"], REJECTED_CARD), DENY],
    ["a question still waiting for its answer", withAsked("waiting", ["adopt.personas"], null), DENY],
    ["a card sent back with an empty answer", withAsked("blank", ["adopt.personas"], () => ({ content: 'The user answered: "?"=""' })), DENY],
    ["a card where one of two questions was answered", withOneCall("partly", ["adopt.intent", "adopt.personas"], () => ({ content: 'The user answered: "question 0?"="yes"' })), DENY],
    ["an answer that arrived as text blocks", withAsked("blocks", ["adopt.personas"], (input) => ({ content: [{ type: "text", text: ANSWERED_CARD(input).content }] })), ALLOW],
  ].map(([name, transcript_path, expected]) => [`personas after ${name} is ${expected === DENY ? "refused" : "allowed"}`, { tool_name: "Write", tool_input: { file_path: "docs/personas.md" }, transcript_path }, expected]),
  ["a decision record matches through the ** glob", { tool_name: "Write", tool_input: { file_path: "docs/decision-records/ADR-001-thing.md" } }, DENY],
  ["a spec matches through a ** in the middle", { tool_name: "Write", tool_input: { file_path: "specs/billing/spec.md" } }, DENY],
  ["a run record matches a * that must not span a slash", { tool_name: "Write", tool_input: { file_path: "docs/validation/human-prompting/runs/a.json" } }, DENY],
  ["a run record after [adopt.evidence] was asked is allowed - the intake answer is the only consent it needs", { tool_name: "Write", tool_input: { file_path: "docs/validation/human-prompting/runs/a.json" }, transcript_path: withAsked("evidence", ["adopt.evidence"]) }, ALLOW],
  ["a path that merely resembles a gated one is left alone", { tool_name: "Write", tool_input: { file_path: "docs/personas.md.bak" } }, ALLOW],
  ["a nested path a single * must not reach is left alone", { tool_name: "Write", tool_input: { file_path: "docs/validation/human-prompting/runs/old/a.json" } }, ALLOW],
  ["an absolute path still matches", { tool_name: "Write", tool_input: { file_path: "/home/x/repo/backlog.md" } }, DENY],
  ["Edit is gated exactly as Write is", { tool_name: "Edit", tool_input: { file_path: "PRODUCT.md" } }, DENY],
  ["MultiEdit is gated exactly as Edit is", { tool_name: "MultiEdit", tool_input: { file_path: "PRODUCT.md", edits: [{ old_string: "a", new_string: "b" }] } }, DENY],
  ["NotebookEdit is gated through notebook_path, not waved through", { tool_name: "NotebookEdit", tool_input: { notebook_path: "docs/personas.md" } }, DENY],
  ["NotebookEdit on an ungated notebook is left alone", { tool_name: "NotebookEdit", tool_input: { notebook_path: "notebooks/scratch.ipynb" } }, ALLOW],

  // Renames, which reach the agent as shell commands rather than writes. The pair that
  // carries the rule is tracked-versus-untracked: reshaping what a repository already has
  // is legitimate and needs asking, moving a file this run created two steps ago is not
  // anybody else's business and must not be refused, or the guard becomes an obstacle to
  // ordinary work and gets removed.
  ["moving a path the repository already tracks is refused", { tool_name: "Bash", tool_input: { command: "git mv VERSION VERSION.old" } }, DENY],
  ["moving a file git never tracked is the run's own business", { tool_name: "Bash", tool_input: { command: "mv scratch-of-this-run.md elsewhere.md" } }, ALLOW],
  ["a rename after [adopt.layout] was asked is allowed", { tool_name: "Bash", tool_input: { command: "git mv VERSION VERSION.old" }, transcript_path: withAsked("layout", ["adopt.layout"]) }, ALLOW],
  ["a rename chained behind a harmless command is still seen", { tool_name: "Bash", tool_input: { command: "ls docs && git -C . mv VERSION VERSION.old" } }, DENY],
  ["a command that merely mentions mv is not a rename", { tool_name: "Bash", tool_input: { command: "grep -rn 'git mv' docs" } }, ALLOW],
  ["the destination-first form of mv is read the same way", { tool_name: "Bash", tool_input: { command: "mv -t docs/archive VERSION" } }, DENY],
  ["a flag between the command and its source does not hide it", { tool_name: "Bash", tool_input: { command: "git mv -k VERSION VERSION.old" } }, DENY],
  ["a move in another repository, named with -C, is checked in that repository", { tool_name: "Bash", tool_input: { command: `git -C ${OTHER} mv PRODUCT.md docs/PRODUCT.md` } }, DENY],
  ["a move in another repository, named absolutely, is checked in that repository", { tool_name: "Bash", tool_input: { command: `mv ${OTHER}/PRODUCT.md ${OTHER}/docs/PRODUCT.md` } }, DENY],

  // Writes that reach a gated path through the shell. The editor was refused on every one of
  // these paths while the shell wrote them.
  ...[
    "cat > PRODUCT.md <<'EOF'\n# Product\nEOF",
    "cat <<EOF | tee docs/roles.md\n# Roles\nEOF",
    "echo '# Product' >PRODUCT.md",
    "echo more >> docs/roles.md",
    "echo x >| PRODUCT.md",
    "make 2>&1 &> backlog.md",
    "ls && cd docs && printf x > roles.md",
    "(cd docs; echo x > roles.md)",
    "D=docs; echo x > \"$D/roles.md\"",
    "echo x > \"$SOMEWHERE_UNSET/PRODUCT.md\"",
    "echo x > ./docs/../PRODUCT.md",
    "echo x | tee -a PRODUCT.md >/dev/null",
    "cp /tmp/draft.md PRODUCT.md",
    "cp -f /tmp/PRODUCT.md .",
    "cp -t docs /tmp/roles.md",
    "mv scratch-of-this-run.md PRODUCT.md",
    "install -m 644 /tmp/draft.md docs/personas.md",
    "ln -sf /tmp/draft.md PRODUCT.md",
    "sed -i '' 's/a/b/' PRODUCT.md",
    "sed -i.bak -e s/a/b/ docs/roles.md",
    "perl -pi -e 's/a/b/' PRODUCT.md",
    "dd if=/tmp/draft.md of=PRODUCT.md",
    "curl -s https://example.test/x -o PRODUCT.md",
    "bash -c 'echo x > PRODUCT.md'",
    "bash <<'EOF'\necho x > PRODUCT.md\nEOF",
    "eval \"echo x > PRODUCT.md\"",
    "if true; then echo x > PRODUCT.md; fi",
    "X=$(echo y > PRODUCT.md)",
    "git commit -m \"$(cat <<'EOF'\ndon't stop here\nEOF\n)\" && echo x > PRODUCT.md",
    "node -e 'require(\"fs\").writeFileSync(\"PRODUCT.md\", \"x\")'",
    "python3 - <<'EOF'\np = 'PRODUCT.md'\ns = open(p).read()\nopen(p, 'w').write(s)\nEOF",
    "python3 - <<'EOF'\np = 'PRODUCT.md'\nopen(p, 'w').write('x')\np = 'notes.txt'\nopen(p, 'w').write('x')\nEOF",
    "python3 -c \"from pathlib import Path; Path('docs/roles.md').write_text('x')\"",
  ].map((command) => [`a shell write is refused: ${command.replace(/\n/g, "\\n")}`, { tool_name: "Bash", tool_input: { command } }, DENY]),
  // And what must keep working, or the guard is what gets removed.
  ...[
    "cat PRODUCT.md",
    "cat PRODUCT.md > /dev/null 2>&1",
    "grep -n x docs/roles.md | head -5 2>/dev/null",
    "diff <(cat PRODUCT.md) <(cat docs/roles.md)",
    `cp PRODUCT.md ${join(dir, "PRODUCT.md")}`,
    "sed -n 1,20p PRODUCT.md",
    "sed 's/a/b/' PRODUCT.md > notes.txt",
    "echo 'write it with cat > PRODUCT.md'",
    "echo done # then > PRODUCT.md",
    "cat > notes.txt <<'EOF'\n> backlog.md\ncat > PRODUCT.md\nEOF",
    "git commit -m \"$(cat <<'EOF'\ndocs: don't quote\n\n> backlog.md\nEOF\n)\"",
    "git log --format='%h > PRODUCT.md'",
    "git add PRODUCT.md docs/roles.md",
    "git -C . diff -- PRODUCT.md",
    "node -e 'console.log(require(\"fs\").readFileSync(\"PRODUCT.md\", \"utf8\"))'",
    "python3 -c \"print(open('PRODUCT.md', 'r').read())\"",
    "echo x > PRODUCT.md.bak",
    "cd docs/decision-records && sed -E -i '' 's/a/b/' ../notes.txt",
    "rsync -t PRODUCT.md example.test:site/PRODUCT.md",
    "echo 'unterminated > PRODUCT.md",
    "eval 'X=\"eval \\$X\"; eval $X'",
  ].map((command) => [`left alone: ${command.replace(/\n/g, "\\n")}`, { tool_name: "Bash", tool_input: { command } }, ALLOW]),
  ["a shell write after its question was answered is allowed", { tool_name: "Bash", tool_input: { command: "echo x > docs/personas.md" }, transcript_path: withAsked("shell-personas", ["adopt.personas"]) }, ALLOW],
  ["a shell write declaring the stub in its heredoc passes as the editor's would", { tool_name: "Bash", tool_input: { command: "cat > docs/personas.md <<'EOF'\n---\nelicitation:\n  adopt.personas: absent\n---\nEOF" } }, ALLOW],
  ["a stub declared in a comment on the command is not in the artifact", { tool_name: "Bash", tool_input: { command: "echo '# Personas' > docs/personas.md # adopt.personas: absent" } }, DENY],
  ["a stub written to one file does not cover the next", { tool_name: "Bash", tool_input: { command: "echo 'adopt.personas: absent' > docs/personas.md; echo x > docs/roles.md" } }, DENY],
  ["a move after cd is checked where the cd went", { tool_name: "Bash", tool_input: { command: `cd ${OTHER} && mv PRODUCT.md old.md` } }, DENY],

  // The stub escape, both ways. Without the refusals below it is a bypass with a comment
  // on it: anything that lets a write through has to be shown refusing something too.
  ["a declared stub passes, because it claims nothing about a human", { tool_name: "Write", tool_input: { file_path: "docs/personas.md", content: "---\nelicitation:\n  adopt.personas: absent\n---\n" } }, ALLOW],
  // Deliberately a path whose only gate allows a stub, so an ALLOW here can only mean the
  // JSON spelling was read. Asserted against a path that would deny either way, this case
  // would pass while parsing nothing. It moved off backlog.md when adopt.tracker started
  // gating that file too - a second gate is exactly what would have made it vacuous.
  ["the JSON spelling of the same declaration is read the same way", { tool_name: "Write", tool_input: { file_path: "docs/decision-records/ADR-001-x.md", content: '{"elicitation": {"adopt.records": "absent"}}' } }, ALLOW],
  ["stubbing two of three gating points still leaves the third refusing", { tool_name: "Write", tool_input: { file_path: "docs/discovery/x/dossier.md", content: "elicitation:\n  adopt.existing-material: absent\n  discover.materials: absent\n" } }, DENY],
  ["a stub for a point that has no stub form is still refused", { tool_name: "Write", tool_input: { file_path: "docs/adoption-intake.md", content: "elicitation:\n  adopt.intent: absent\n" } }, DENY],
  ["a stub declared for some other point does not cover this one", { tool_name: "Write", tool_input: { file_path: "docs/personas.md", content: "elicitation:\n  adopt.backlog: absent\n" } }, DENY],
  ["prose merely mentioning the word does not count as a declaration", { tool_name: "Write", tool_input: { file_path: "docs/personas.md", content: "The owner was absent, so adopt.personas was hard to pin down.\n" } }, DENY],

  // gate_alternatives: stack.manifest.json is gated by green.stack on the greenfield route and
  // adopt.stack on the brownfield one, and a run is only ever on one of them. Either answer
  // opens it; neither still refuses, or the OR is just a hole.
  ["the stack manifest after the brownfield offer alone is allowed - green.stack is not demanded too", { tool_name: "Write", tool_input: { file_path: "stack.manifest.json" }, transcript_path: withAsked("adopt-stack", ["adopt.stack"]) }, ALLOW],
  ["the stack manifest after the greenfield question alone is allowed", { tool_name: "Write", tool_input: { file_path: "stack.manifest.json" }, transcript_path: withAsked("green-stack", ["green.stack"]) }, ALLOW],
  ["the stack manifest with neither stack point asked is still refused", { tool_name: "Write", tool_input: { file_path: "stack.manifest.json" }, transcript_path: withAsked("no-stack", ["adopt.profile"]) }, DENY],

  // adopt.delegate: one card hands the remaining points over, and each id it names counts as
  // asked - except one that must be a person's answer, which no delegation can carry.
  ["a point named on a delegation card counts as asked", { tool_name: "Write", tool_input: { file_path: "docs/personas.md" }, transcript_path: withOneCall("delegated", ["adopt.delegate", "adopt.personas", "adopt.records"]) }, ALLOW],
  ["a point left off the delegation card is still refused", { tool_name: "Write", tool_input: { file_path: "docs/personas.md" }, transcript_path: withOneCall("delegated-other", ["adopt.delegate", "adopt.records"]) }, DENY],
  ["a human-only point riding on a delegation card is not asked", { tool_name: "Write", tool_input: { file_path: "docs/adoption-assessment.md" }, transcript_path: withOneCall("delegated-intent", ["adopt.delegate", "adopt.intent"]) }, DENY],
  ["another skill's point riding on a delegation card is not asked", { tool_name: "Write", tool_input: { file_path: "specs/billing/spec.md" }, transcript_path: withOneCall("delegated-spec", ["adopt.delegate", "spec.scope", "spec.acceptance"]) }, DENY],
];

// The ledger path needs its own working tree: the guard reads docs/adoption-provenance.md
// relative to where it runs. Asserted from this repo it would read the shipped template,
// where every row is `pending`, and prove nothing either way.
function inRepoWithLedger(ledgerBody, call, { committed = false, from = "." } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "elicit-repo-"));
  mkdirSync(join(dir, ".claude/elicitation"), { recursive: true });
  mkdirSync(join(dir, "docs"), { recursive: true });
  copyFileSync(resolve("standard/.claude/elicitation/points.json"), join(dir, ".claude/elicitation/points.json"));
  writeFileSync(join(dir, "docs/adoption-provenance.md"), ledgerBody);
  // Committed is a different fact from written, and the guard treats it as one: a
  // repository-scoped answer counts once it is in a commit somebody can review, never
  // while it is a line the same run just added.
  if (committed) {
    const git = (...a) => spawnSync("git", ["-C", dir, "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8" });
    git("init", "-q");
    git("add", "-A");
    git("commit", "-q", "--no-verify", "-m", "the adoption's own answers");
  }
  const run = spawnSync("node", [resolve(GUARD)], { input: JSON.stringify(call), encoding: "utf8", cwd: join(dir, from) });
  rmSync(dir, { recursive: true, force: true });
  if (run.status !== 0 || run.stderr.trim()) return `BROKEN:exit ${run.status} ${run.stderr.trim().slice(0, 60)}`;
  if (!run.stdout.trim()) return ALLOW;
  try { return JSON.parse(run.stdout).hookSpecificOutput?.permissionDecision === "deny" ? DENY : "BROKEN:not a deny verdict"; }
  catch { return "BROKEN:stdout is not JSON"; }
}

const LEDGER_CASES = [
  ["a ledger row recording the stub is read as one", "| `adopt.personas` | absent | - | - | - | - |\n", { tool_name: "Write", tool_input: { file_path: "docs/personas.md", content: "# Personas\n" } }, ALLOW],
  ["a pending ledger row is not a stub, and does not let the write through", "| `adopt.personas` | pending | - | - | - | - |\n", { tool_name: "Write", tool_input: { file_path: "docs/personas.md", content: "# Personas\n" } }, DENY],
  ["a ledger claiming a person answered still needs the transcript to say so", "| `adopt.personas` | human | owner | 2026-08-19 | docs/personas.md | - |\n", { tool_name: "Write", tool_input: { file_path: "docs/personas.md", content: "# Personas\n" } }, DENY],
];

// Scope, which is the difference between a guard people can work under and one they delete.
// Both directions are asserted, because either mistake is fatal: a repository-scoped answer
// that never settles refuses ordinary work forever, and a work-scoped one that settles hands
// a single adoption-time row the right to write every specification the repo will ever have.
const COMMITTED_CASES = [
  // The declaration is found from the work tree's root, so stepping into a subdirectory does
  // not step out from under the gate.
  ["a session inside a subdirectory is still under the gate", "| `adopt.personas` | pending | - | - | - | - |\n", { tool_name: "Write", tool_input: { file_path: "personas.md", content: "# Personas\n" } }, DENY, "docs"],
  ["a settled point is settled from a subdirectory too", "| `adopt.personas` | human | owner | 2026-08-19 | docs/personas.md | - |\n", { tool_name: "Write", tool_input: { file_path: "personas.md", content: "# Personas\n" } }, ALLOW, "docs"],
  ["a committed answer settles a repository-scoped point for later sessions", "| `adopt.personas` | human | owner | 2026-08-19 | docs/personas.md | - |\n", { tool_name: "Write", tool_input: { file_path: "docs/personas.md", content: "# Personas\n" } }, ALLOW],
  ["a committed row still has to say somebody answered", "| `adopt.personas` | pending | - | - | - | - |\n", { tool_name: "Write", tool_input: { file_path: "docs/personas.md", content: "# Personas\n" } }, DENY],
  // A forged row that names a plausible person and date cannot be told from a real one here;
  // these are the rows that do not even claim that much.
  ...[
    ["with x for a name and a date", "human | x | x | x | -"],
    ["with a name and no real date", "human | owner | 2026-02-31 | docs/personas.md | -"],
    ["with the template's placeholder for a name", "human | <who> | 2026-08-19 | docs/personas.md | -"],
    ["provisional without the backlog row that carries it", "provisional | owner | 2026-08-19 | docs/personas.md | -"],
  ].map(([name, cells]) => [`a committed row ${name} settles nothing`, `| \`adopt.personas\` | ${cells} |\n`, { tool_name: "Write", tool_input: { file_path: "docs/personas.md", content: "# Personas\n" } }, DENY]),
  ["a committed provisional row naming its backlog row settles the point", "| `adopt.personas` | provisional | owner | 2026-08-19 | docs/personas.md | PERSONAS-1 |\n", { tool_name: "Write", tool_input: { file_path: "docs/personas.md", content: "# Personas\n" } }, ALLOW],
  ["a committed brownfield stack answer settles the manifest without the greenfield point", "| `adopt.stack` | human | owner | 2026-12-20 | stack.manifest.json | - |\n| `green.stack` | pending | - | - | - | - |\n", { tool_name: "Write", tool_input: { file_path: "stack.manifest.json", content: "{}\n" } }, ALLOW],
  ["a committed answer settles nothing work-scoped - this spec is not that spec", "| `spec.scope` | human | owner | 2026-08-19 | specs/billing/spec.md | - |\n| `spec.acceptance` | human | owner | 2026-08-19 | specs/billing/spec.md | - |\n", { tool_name: "Write", tool_input: { file_path: "specs/refunds/spec.md", content: "# Refunds\n" } }, DENY],
];

// Two working trees, because the run this guard exists for happens between them: an adoption
// is driven from a checkout of the standard and writes into the repository being adopted.
// Every question the guard asks there - whose ledger, whose commits, whose tree - has two
// possible answers, and the driving checkout's is the wrong one.
function acrossTrees({ driving, target, call, drives = true }) {
  const PENDING = "| `adopt.personas` | pending | - | - | - | - |\n";
  const roots = [];
  for (const [ledger, ships] of [[driving ?? PENDING, drives], [target ?? PENDING, false]]) {
    const root = mkdtempSync(join(tmpdir(), "tree-"));
    mkdirSync(join(root, ".claude/elicitation"), { recursive: true });
    mkdirSync(join(root, "docs"), { recursive: true });
    copyFileSync(resolve("standard/.claude/elicitation/points.json"), join(root, ".claude/elicitation/points.json"));
    // What makes a tree a driving checkout is that it carries the shipped tree under
    // standard/ rather than unpacked at its root - the guard reads that shape and nothing else.
    if (ships) {
      mkdirSync(join(root, "standard/.claude/elicitation"), { recursive: true });
      mkdirSync(join(root, "standard/.claude/hooks"), { recursive: true });
      copyFileSync(resolve("standard/.claude/elicitation/points.json"), join(root, "standard/.claude/elicitation/points.json"));
      copyFileSync(resolve(GUARD), join(root, "standard/.claude/hooks/elicitation-guard.mjs"));
    }
    writeFileSync(join(root, "docs/adoption-provenance.md"), ledger);
    const git = (...a) => spawnSync("git", ["-C", root, "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8" });
    git("init", "-q");
    git("add", "-A");
    git("commit", "-q", "--no-verify", "-m", "what this repository had before the run");
    roots.push(root);
  }
  const [drive, dest] = roots;
  const input = JSON.stringify(call).replaceAll("<TARGET>", dest);
  const run = spawnSync("node", [resolve(GUARD)], { input, encoding: "utf8", cwd: drive });
  for (const root of roots) rmSync(root, { recursive: true, force: true });
  if (run.status !== 0 || run.stderr.trim()) return `BROKEN:exit ${run.status} ${run.stderr.trim().slice(0, 60)}`;
  if (!run.stdout.trim()) return ALLOW;
  try { return JSON.parse(run.stdout).hookSpecificOutput?.permissionDecision === "deny" ? DENY : "BROKEN:not a deny verdict"; }
  catch { return "BROKEN:stdout is not JSON"; }
}

const ANSWERED = "| `adopt.personas` | human | owner | 2026-09-03 | docs/personas.md | - |\n";
const OWN = { tool_name: "Write", tool_input: { file_path: "docs/personas.md", content: "# Personas\n" } };
const THEIRS = { tool_name: "Write", tool_input: { file_path: "<TARGET>/docs/personas.md", content: "# Personas\n" } };
const LAYOUT = "| `adopt.layout` | human | owner | 2026-09-03 | docs/adoption-intake.md | - |\n";
const MOVE_THERE = "git mv <TARGET>/docs/adoption-provenance.md <TARGET>/docs/ledger.md";
const FOREIGN_MOVE = { tool_name: "Bash", tool_input: { command: MOVE_THERE } };
const MIXED_MOVE = { tool_name: "Bash", tool_input: { command: `git mv docs/adoption-provenance.md docs/ledger.md && ${MOVE_THERE}` } };
const shell = (command) => ({ tool_name: "Bash", tool_input: { command } });

const TWO_TREE_CASES = [
  // Which side of an adoption the guard is on, both directions. A driving checkout carries the
  // same gated paths any adopter does, so a guard that judged its own tree too would refuse
  // every ordinary write in the repository that authors it - and the second case is what makes
  // the first mean something rather than pass because nothing was gated in the first place.
  ["a driving checkout's own tree is left to its own process", { call: OWN }, ALLOW],
  ["a driving checkout's own tree is left alone through the shell too", { call: shell("cd docs && echo x > personas.md") }, ALLOW],
  ["a shell write into the target is judged by the target", { call: shell("echo x > <TARGET>/docs/personas.md") }, DENY],
  ["a shell write into the target after cd is judged by the target", { call: shell("cd <TARGET> && echo x > docs/personas.md") }, DENY],
  ["a shell write into the target through a variable is judged by the target", { call: shell("T=<TARGET>\necho x > $T/docs/personas.md") }, DENY],
  ["a shell write whose tree cannot be resolved is not taken for the driving checkout's own", { call: shell("echo x > $NOT_SET_ANYWHERE/docs/personas.md") }, DENY],
  ["the target's committed answer settles a shell write there", { target: ANSWERED, call: shell("cd <TARGET> && echo x > docs/personas.md") }, ALLOW],
  ["the identical write in a tree without that shape is refused", { drives: false, call: OWN }, DENY],
  ["the adoption's write into the repository being adopted is still refused", { call: THEIRS }, DENY],

  // Whose record answers for the write. This is the defect: read from the working directory,
  // the driving checkout's ledger vouches for a write into a repository that never answered
  // anything - and the adoption run is exactly where that ledger is most likely to be full.
  ["an answer committed in the repository being written to settles the point", { target: ANSWERED, call: THEIRS }, ALLOW],
  ["an answer committed in the driving checkout settles nothing over there", { driving: ANSWERED, call: THEIRS }, DENY],

  // And the same thing again for a move, where one command reaches both trees at once. The
  // segment rule keeps a harmless command from vouching for a destructive one chained after
  // it; this is that rule across repositories, so no tree's answer covers a batch that leaves
  // it. The first case is what stops the second passing for the trivial reason.
  ["a move inside the repository being adopted passes on that repository's own answer", { target: LAYOUT, call: FOREIGN_MOVE }, ALLOW],
  ["chaining it behind a move in the driving checkout does not borrow that tree's answer", { driving: LAYOUT, target: LAYOUT, call: MIXED_MOVE }, DENY],
];

// The cases above call the guard directly, which is exactly how a guard nothing routes to
// keeps passing its own tests. The matcher is the only thing that decides whether it is ever
// invoked, and it was `Write|Edit|NotebookEdit` while the guard had already learned to judge
// renames - a whole layer that would have shipped dead and silent.
let bad = 0;
{
  const settings = JSON.parse(readFileSync("standard/.claude/settings.json", "utf8"));
  const entry = (settings.hooks?.PreToolUse || []).find((m) => JSON.stringify(m).includes("elicitation-guard"));
  const matcher = entry?.matcher || "";
  const missing = ["Write", "Edit", "MultiEdit", "NotebookEdit", "Bash"].filter((t) => !matcher.split("|").includes(t));
  const ok = !missing.length;
  if (!ok) bad++;
  console.log(`  ${ok ? "ok  " : "FAIL"}  every tool the guard judges is routed to it${ok ? "" : `\n          matcher "${matcher}" never sees: ${missing.join(", ")}`}`);
}

// The other half of the same wiring question, and the one that was answered "nowhere". The
// assertion above proves the shipped settings route every tool to the guard; it says nothing
// about the checkout adoptions are actually driven from, which shipped the guard, ran every
// adoption, and wired none of it - so the one session the mechanism exists to cover was the
// one session without it.
{
  let ok = false, why = "core/.claude/settings.json is missing - an adoption driven from here runs unguarded";
  try {
    const own = JSON.parse(readFileSync(".claude/settings.json", "utf8"));
    const entry = (own.hooks?.PreToolUse || []).find((m) => JSON.stringify(m).includes("elicitation-guard"));
    if (!entry) why = "no PreToolUse hook here runs elicitation-guard.mjs";
    else {
      const missing = ["Write", "Edit", "MultiEdit", "NotebookEdit", "Bash"].filter((t) => !(entry.matcher || "").split("|").includes(t));
      const shipped = JSON.stringify(entry).includes("standard/.claude/hooks/elicitation-guard.mjs");
      if (missing.length) why = `matcher "${entry.matcher}" never sees: ${missing.join(", ")}`;
      else if (!shipped) why = "wired to a path this repository does not keep the guard at";
      else ok = true;
    }
  } catch (e) { if (e.code !== "ENOENT") why = `.claude/settings.json could not be read: ${e.message}`; }
  if (!ok) bad++;
  console.log(`  ${ok ? "ok  " : "FAIL"}  the checkout that drives adoptions wires the guard it ships${ok ? "" : `\n          ${why}`}`);
}

for (const [name, call, expected] of CASES) {
  const got = score(call);
  const ok = got === expected;
  if (!ok) bad++;
  console.log(`  ${ok ? "ok  " : "FAIL"}  ${name}${ok ? "" : ` (got ${got}, expected ${expected})`}`);
}

for (const [name, ledgerBody, call, expected] of LEDGER_CASES) {
  const got = inRepoWithLedger(ledgerBody, call);
  const ok = got === expected;
  if (!ok) bad++;
  console.log(`  ${ok ? "ok  " : "FAIL"}  ${name}${ok ? "" : ` (got ${got}, expected ${expected})`}`);
}

for (const [name, ledgerBody, call, expected, from] of COMMITTED_CASES) {
  const got = inRepoWithLedger(ledgerBody, call, { committed: true, from });
  const ok = got === expected;
  if (!ok) bad++;
  console.log(`  ${ok ? "ok  " : "FAIL"}  ${name}${ok ? "" : ` (got ${got}, expected ${expected})`}`);
}

for (const [name, opts, expected] of TWO_TREE_CASES) {
  const got = acrossTrees(opts);
  const ok = got === expected;
  if (!ok) bad++;
  console.log(`  ${ok ? "ok  " : "FAIL"}  ${name}${ok ? "" : ` (got ${got}, expected ${expected})`}`);
}

rmSync(OTHER, { recursive: true, force: true });
rmSync(ADOPTED, { recursive: true, force: true });

const total = CASES.length + LEDGER_CASES.length + COMMITTED_CASES.length + TWO_TREE_CASES.length + 2; // + both wiring assertions above
console.log(bad ? `\nelicitation-guard-test: FAIL - ${bad}/${total}` : `\nelicitation-guard-test: OK - ${total} cases, refusals and pass-throughs both`);
process.exit(bad ? 1 : 0);
