#!/usr/bin/env node
// elicitation-guard - a write to a gated artifact is refused until its question was answered.
//
// PreToolUse hook. Reads the tool call on stdin, and refuses Write/Edit to a path some
// elicitation point gates unless that point's question was already answered in this session.
//
// This exists because the two weaker mechanisms are not enough on their own. A sentence in
// a skill telling the agent to ask has no force: the rule was written in onboard.md, in the
// right place and in plain words, and a full adoption ignored it. A gate on the artifact
// catches the omission at review, which is after the personas were invented and after the
// owner's directory naming was replaced across seventy-eight files. Only a hook refuses
// before the write lands, and only a hook is not the model's decision to make.
//
// It cannot cover everything, and says so rather than implying it does. Most points gate a
// path, and adopt.layout gates a rename - which arrives as a shell command
// rather than a write, so this hook reads Bash too. Renaming what a repository already has
// is the single most destructive thing an adoption does, because it looks like tidying: one
// unasked move put seventy-eight files under different names and broke fifty-three links.
// Only paths git already tracks count - a file the adoption itself created a minute ago is
// its own to move. The rest gate something this hook cannot see - a phase boundary, a commit,
// a layout that does not exist yet; the static check and human review carry those.
//
// Fail-close. No transcript means the question cannot be shown to have happened, and a
// guard that waves work through when it has no evidence is the exact defect it was built
// to catch. The refusal says which point is missing and what the three answers are, so the
// remedy is one call away rather than a puzzle. A points file that exists but does not parse
// is the same case one layer down: the gate is declared and cannot be read, so every gated
// write is refused until the JSON is fixed - not skipped as if no point had been declared.
//
// Two things settle a point besides asking in this session. A repository-scoped question -
// who the product is for, how the records are kept, which profile it runs at - is asked once,
// and a committed row in docs/adoption-provenance.md answers it for every session after. Work-
// scoped questions get none of that: the scope of a specification is not answered by a row
// about a different one, so those are asked every time. Without the distinction this guard is
// not strict but unlivable, refusing an ordinary decision record months after adoption until
// the run re-asks an adoption question - and a guard nobody can work under gets deleted.
//
// The other thing it deliberately does NOT forbid: writing a stub. A run with nobody watching
// cannot ask, and a guard that only accepts an answered question would leave such a run no
// legal move at all - which in practice means the guard gets taken out rather than obeyed.
// So the write is also allowed when the content itself declares that point `absent` (or
// `inferred`, where the point permits it): visibly not claiming an answer is honest, and it
// is guessing that this exists to stop. What it costs is paid later and in the open - the
// artifact gate checks a declared stub really is one, and the run reads as incomplete
// rather than as done.
//
// It also runs on the other side of an adoption, in the checkout that drives one - which is
// where the adoption's own writes are actually made. There it judges only the writes that
// leave the checkout, and leaves the driving repository's tree to its own process. Judging
// both, the standard's repository could not wire the guard it ships at all: it holds the same
// gated paths any adopter does behind a deliberately `pending` template ledger, so every
// ordinary write in it would be refused. Which side it is on is read from the tree's own
// shape, never from configuration - see DRIVES_ADOPTIONS below.
//
// Ships to adopting repos. Node built-ins only.
//
// Speaks the same contract as the other hooks here, and for the same reason: a refusal is
// well-formed deny JSON on stdout with exit 0, never a nonzero exit. verifyAgentGuards.sh
// scores a nonzero exit as BROKEN, and it is right to - the hooks are silent when they
// allow, so an exit code is the one signal that cannot be told apart from a crash.

import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

// Core keeps the shipped tree under standard/; an adopting repo unpacks it at the root.
// Try both rather than assume, so the guard behaves the same on either side of adoption.
const POINTS = [
  "standard/.claude/elicitation/points.json",
  ".claude/elicitation/points.json",
];

function allow() { process.exit(0); }
function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: reason,
      },
    }),
  );
  process.exit(0);
}

let payload = "";
process.stdin.on("data", (c) => (payload += c));
process.stdin.on("end", () => {
  // Every other early exit in this file is a denial, on exactly this reasoning: a guard that
  // cannot read what it would check has not checked it. This one used to be the sole exception
  // - unparseable stdin passed - which made a truncated or malformed payload the one way past
  // a guard that is fail-closed everywhere else, indistinguishable from a clean pass.
  let call;
  try { call = JSON.parse(payload); }
  catch {
    deny(
      "Refused: this guard could not parse its input as JSON, so nothing checked whether the\n" +
      "write it is being asked about was ever asked. It fails closed on purpose - a guard that\n" +
      "passes without being able to read the call is indistinguishable from no guard at all.",
    );
  }

  const tool = call.tool_name || "";
  const WRITE_TOOLS = ["Write", "Edit", "NotebookEdit"];
  if (!WRITE_TOOLS.includes(tool) && tool !== "Bash") allow();

  let declared = null;
  for (const p of POINTS) {
    try { declared = JSON.parse(readFileSync(p, "utf8")); break; } catch { /* try the next */ }
  }
  if (!declared) {
    const broken = POINTS.find((p) => existsSync(p));
    if (broken) {
      deny(`Refused: ${broken} exists but could not be parsed, so nothing checked whether this artifact was ever asked about. Fix the JSON and retry.`);
    }
    allow();
  }

  // A glob here is deliberately small: ** spans directories, * does not span a slash.
  const rx = (g) =>
    new RegExp("(^|/)" + g.split("**").map((p) => p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*")).join(".*") + "$");

  // Tracked means the repository had it before this session started caring. That is the whole
  // distinction worth drawing: moving somebody's directory needs their say-so, moving the file
  // you wrote two steps ago does not. Outside a git work tree there is no repository naming to
  // overwrite, so nothing to refuse - this is the one place passing is the correct answer to
  // an unanswerable question rather than a hole in a fail-closed guard.
  //
  // Asked in the right repository, which is not always this one. An adoption is driven from a
  // checkout of the standard and writes into a different tree, so it spells the move either
  // `git -C <target> mv` or with absolute paths. Asking git here about a path over there gets
  // "untracked" for everything - the answer that waves the whole thing through.
  const trackedIn = (dir, path) =>
    spawnSync("git", ["-C", dir, "ls-files", "--error-unmatch", "--", path], { encoding: "utf8" }).status === 0;
  const tracked = (path, cd) => {
    if (cd) return trackedIn(cd, path);
    if (path.startsWith("/")) {
      const cut = path.lastIndexOf("/");
      return trackedIn(path.slice(0, cut) || "/", path.slice(cut + 1));
    }
    return trackedIn(".", path);
  };

  // The same reasoning one step further, for the record rather than the rename. The tree that
  // owns the artifact is not always the tree this guard runs in: an adoption is driven from a
  // checkout of the standard and writes into somebody else's repository. Reading the ledger
  // from the working directory then answers a question about the wrong repository - the
  // driving checkout's record vouching for a write into the target's tree.
  const rootOf = (dir) => {
    const r = spawnSync("git", ["-C", dir, "rev-parse", "--show-toplevel"], { encoding: "utf8" });
    return r.status === 0 ? r.stdout.trim() : null;
  };
  // The directory need not exist yet - a gated path can be the first file in `docs/discovery/`
  // and `git -C` on a missing one fails, which would drop the owner back to this tree and
  // re-open exactly the confusion above. Walk up to the nearest ancestor that is there.
  const dirOf = (path, cd) => {
    if (cd) return cd;
    if (!path.startsWith("/")) return ".";
    let dir = path.slice(0, path.lastIndexOf("/")) || "/";
    while (dir !== "/" && !existsSync(dir)) dir = dir.slice(0, dir.lastIndexOf("/")) || "/";
    return dir;
  };

  // Segment-by-segment, like the other guards here, so a harmless command chained before a
  // move cannot vouch for it. `git -C <dir> mv` is spelled out because it is the form an agent
  // reaches for when it does not want to cd.
  const movedFromUnder = (cmd) => {
    const out = [];
    for (const segment of cmd.split(/\n|;|&&|\|\||\|/)) {
      const m = /^\s*(?:git\s+(?:-C\s+(\S+)\s+)?)?mv\s+(.+)$/.exec(segment);
      if (!m) continue;
      const cd = m[1] ? m[1].replace(/^["']|["']$/g, "") : null;
      const tokens = (m[2].match(/"[^"]*"|'[^']*'|\S+/g) || []).map((a) => a.replace(/^["']|["']$/g, ""));
      // `mv -t DIR src...` names its destination first, so the usual last-argument rule reads
      // the only source as a destination and finds nothing to check. The attached spellings
      // (`-tDIR`, `--target-directory=DIR`) have to be recognised too: read as unknown flags
      // they leave `target` set, and the last real source is popped as the destination.
      const sources = [];
      let target = true;
      for (let i = 0; i < tokens.length; i++) {
        const t = tokens[i];
        if (!t) continue;
        if (t === "-t" || t === "--target-directory") { i++; target = false; continue; }
        if (t.startsWith("--target-directory=") || /^-t./.test(t)) { target = false; continue; }
        if (t.startsWith("-")) continue;
        sources.push(t);
      }
      if (target) sources.pop();
      for (const src of sources) if (tracked(src, cd) && !out.some((m) => m.path === src)) out.push({ path: src, cd });
    }
    return out;
  };

  let target, verb, gating, ownerDirs;
  if (tool === "Bash") {
    const moved = movedFromUnder(String(call.tool_input?.command || ""));
    if (!moved.length) allow();
    target = moved.map((m) => m.path).join(", ");
    ownerDirs = moved.map((m) => dirOf(m.path, m.cd));
    verb = "moving";
    gating = (declared.points || []).filter((p) => p.gate_renames);
  } else {
    target = String(call.tool_input?.file_path ?? call.tool_input?.notebook_path ?? "").replace(/\\/g, "/");
    if (!target) allow();
    ownerDirs = [dirOf(target, null)];
    verb = "writing";
    gating = (declared.points || []).filter((p) => (p.gate_globs || []).some((g) => rx(g).test(target)));
  }
  if (!gating.length) allow();

  // A checkout that drives adoptions rather than being one is recognised by its own shape: it
  // carries the shipped tree under `standard/`, which is the same signal this file already
  // uses to find the point list. An adopter unpacks that tree at its root and never matches.
  //
  // Read from the tree rather than from an environment variable on purpose. A switch would be
  // an exemption any repository could set for itself - its own writes land in its own tree, so
  // sparing those spares everything - and this guard has exactly three outcomes for a gated
  // write, with no configuration adding a fourth. What the shape decides is narrower: *whose*
  // writes are judged here. `align-to-standards` runs from a checkout of the standard and
  // writes into the target, so that session is the one the whole mechanism exists to cover;
  // it had no wiring at all, because wiring it to judge this tree too is unlivable. The
  // standard's repository holds the same gated paths any adopter does (PRODUCT.md, personas,
  // decision records, specs) behind a template ledger that is `pending` by design, so every
  // ordinary write in it would be refused - and a guard nobody can work under gets unwired,
  // which is the state this exists to end.
  // One command can move several paths, and the segment rule above exists precisely so that
  // one harmless half cannot vouch for the other. The same applies across trees: if the moved
  // paths do not all belong to one work tree, no single ledger speaks for the batch, so there
  // is no owner and nothing is read - which leaves the refusal below.
  const ownerRoots = ownerDirs.map(rootOf);
  const sameTree = ownerRoots.every((r) => r === ownerRoots[0]);
  const ownerRoot = sameTree ? ownerRoots[0] : null;
  const DRIVES_ADOPTIONS = existsSync("standard/.claude/elicitation/points.json")
    && existsSync("standard/.claude/hooks/elicitation-guard.mjs");
  if (DRIVES_ADOPTIONS) {
    const here = rootOf(".");
    if (here && ownerRoot === here) allow();
  }

  // Two places a declaration can live, and both count. The ledger is the real record - one
  // table a reviewer reads in a single pass - and the content of the write itself is the
  // bootstrap case, for the write that creates the ledger or precedes it.
  const LEDGERS = ["docs/adoption-provenance.md", "standard/docs/adoption-provenance.md"];
  const under = (f) => (ownerRoot ? `${ownerRoot}/${f}` : f);
  const ledger = !sameTree ? "" : LEDGERS
    .map((f) => { try { return readFileSync(under(f), "utf8"); } catch { return ""; } })
    .join("\n");
  const written = String(call.tool_input?.content ?? call.tool_input?.new_string ?? call.tool_input?.new_source ?? "") + "\n" + ledger;
  // Three spellings, one pattern: YAML `id: state`, JSON `"id": "state"`, and the ledger's
  // `| \`id\` | state |`. A repo should not have to learn a notation to be honest.
  const declares = (id, state) => {
    const k = id.replace(/\./g, "\\.");
    return new RegExp(`(^|[\\s"'])${k}["']?\\s*:\\s*["']?${state}\\b`, "m").test(written)
      || new RegExp(`\\|\\s*\`?${k}\`?\\s*\\|\\s*${state}\\s*\\|`, "m").test(written);
  };
  const stubbed = (p) =>
    (p.allowed_provenance || []).some((state) => state !== "human" && state !== "provisional" && declares(p.id, state));

  // A repository-scoped question is asked once and the answer belongs to the repository, so a
  // committed answered row is what satisfies it from then on. Without this the guard is
  // unlivable rather than strict: every point gating `docs/decision-records/**` or
  // `docs/roles.md` was answered during the adoption, and demanding transcript evidence
  // again would refuse an ordinary `adr-write` months later until it re-asked how the
  // repository wants its records handled. A guard nobody can work under gets removed, and a
  // removed guard catches nothing.
  //
  // Committed, not merely written. Reading the file on disk would let a run add the row and
  // the artifact in one breath, which is the laundering path the transcript check exists to
  // close. `git show HEAD:` means the answer was recorded in a commit somebody can review.
  // That is an attestation, not proof: nothing gates the ledger itself, so a row naming a
  // person and a date nobody can confirm still settles the point. What is refused here is the
  // row that does not even claim that much.
  //
  // Work-scoped points are never settled this way. The scope of *this* specification is not
  // answered by a row somebody wrote about a different one.
  let committed = null;
  const committedLedger = () => {
    if (committed !== null) return committed;
    committed = !sameTree ? "" : LEDGERS
      .map((f) => spawnSync("git", ["-C", ownerRoot || ".", "show", `HEAD:${f}`], { encoding: "utf8" }))
      .map((r) => (r.status === 0 ? r.stdout : ""))
      .join("\n");
    return committed;
  };
  const names = (cell) => /\p{L}{2}/u.test(cell || "") && !/^<.*>$|\{\{/.test(cell);
  const isDate = (cell) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cell || "")) return false;
    const d = new Date(`${cell}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(cell);
  };
  const settled = (p) => {
    if (p.scope !== "repository") return false;
    const led = committedLedger();
    // An answer, not any recorded state: `absent` is a stub and `inferred` is a conclusion the
    // agent drew, and neither is somebody having decided. A recorded stub still passes, but one
    // line up, through the content declaration - which is where it belongs, because that path
    // says out loud that the write is standing on a gap rather than on an answer.
    return led.split("\n").some((row) => {
      const [id, state, who, when, , backlog] = row.split("|").slice(1).map((c) => c.trim().replace(/^`|`$/g, ""));
      if (id !== p.id || !(p.allowed_provenance || []).includes(state)) return false;
      if (state === "human") return names(who) && isDate(when);
      return state === "provisional" && names(backlog);
    });
  };

  // A point is met by its own answer or by one of its `gate_alternatives` - points that ask the
  // same thing on a route this session cannot also be on (points.json, $gate_globs). Without it
  // the AND below demanded the greenfield stack point on a brownfield run, or the reverse.
  const byId = new Map((declared.points || []).map((p) => [p.id, p]));
  const routes = (p) => [p, ...(p.gate_alternatives || []).map((id) => byId.get(id)).filter(Boolean)];

  // Ahead of the transcript check on purpose. A stub asserts nothing about a human, so
  // requiring evidence of one would leave a run with no witness no legal move at all.
  const unmet = gating.filter((p) => !routes(p).some((q) => stubbed(q) || settled(q)));
  if (!unmet.length) allow();

  const transcript = call.transcript_path;
  if (!transcript) {
    deny(
      `Refused: ${target} is gated by ${unmet.map((p) => p.id).join(", ")} and this guard has no\n` +
      `transcript to check the question against. It fails closed on purpose - a guard that\n` +
      `passes without evidence is indistinguishable from no guard at all.`,
    );
  }

  // Structural, not textual. A question counts when an assistant turn really called the tool
  // and a person's answer came back for that very call - not when the model wrote the tool's
  // name, and not when the card was put and then rejected or left partly blank. Compaction replays the model's own
  // summary of a session back as a user turn, so a summary saying it asked about personas
  // would otherwise vouch for the write it is summarising. That is the laundering path,
  // and it is the one an agent under pressure to finish would find first.
  // The id rides in metadata.source, which the person answering never sees (points.json,
  // $point_id_contract); one call can put several questions, so the field lists every id asked.
  // The bracketed [id] header is still read: every transcript before 1.0.4 carries it, and so
  // does an adopted repo on an older skill.
  //
  // A delegation card ("decide the rest for me, I will review" - a point declaring `delegates`)
  // lists every point it hands over beside its own id, and each counts as asked. Only a point
  // the delegation may cover does: owned by the same skill and allowed to be `provisional`. A
  // point that must be a person's answer cannot ride in on a card that hands the answer away.
  const ownedBy = (p, skill) => (Array.isArray(p.skill) ? p.skill : [p.skill]).includes(skill);
  const pointIds = (input) => {
    const ids = new Set();
    for (const id of String(input?.metadata?.source || "").split(/[\s,]+/)) if (id) ids.add(id);
    for (const q of input?.questions || []) {
      const m = /\[([a-z0-9.\-]+)\]/i.exec(q.header || "");
      if (m) ids.add(m[1]);
    }
    const delegation = [...ids].map((id) => byId.get(id)).find((p) => p?.delegates);
    if (!delegation) return ids;
    const { skill, provenance } = delegation.delegates;
    return new Set([...ids].filter((id) => {
      const p = byId.get(id);
      return p === delegation || (p && ownedBy(p, skill) && (p.allowed_provenance || []).includes(provenance));
    }));
  };
  // An answered card comes back as `"question"="answer"` pairs, one per question. Ids are listed
  // per call and not per question, so one unanswered question leaves the whole call unanswered.
  const isAnswer = (result, questions) => {
    if (result.is_error) return false;
    const text = Array.isArray(result.content)
      ? result.content.map((c) => c?.text || "").join("\n")
      : String(result.content || "");
    return (text.match(/"="(?!"(?:[.,\s]|$))/g) || []).length >= Math.max(questions, 1);
  };
  const put = new Map(); // tool_use id -> { ids, questions }
  const answered = new Set();
  try {
    for (const line of readFileSync(transcript, "utf8").split("\n")) {
      if (!line.includes("AskUserQuestion") && !line.includes("tool_result")) continue; // cheap prefilter; transcripts are large
      let entry;
      try { entry = JSON.parse(line); } catch { continue; }
      const msg = entry.message || {};
      if (!Array.isArray(msg.content)) continue;
      for (const b of msg.content) {
        if (msg.role === "assistant" && b.type === "tool_use" && b.name === "AskUserQuestion" && b.id) {
          put.set(b.id, { ids: pointIds(b.input), questions: (b.input?.questions || []).length });
        } else if (msg.role === "user" && b.type === "tool_result" && put.has(b.tool_use_id)) {
          const { ids, questions } = put.get(b.tool_use_id);
          if (isAnswer(b, questions)) for (const id of ids) answered.add(id);
        }
      }
    }
  } catch {
    deny(`Refused: cannot read the session transcript, so ${target} cannot be shown to have been answered for.`);
  }

  const missing = unmet.filter((p) => !routes(p).some((q) => answered.has(q.id)));
  if (!missing.length) allow();

  const p = missing[0];
  const unanswered = [...put.values()].some(({ ids }) => routes(p).some((q) => ids.has(q.id)));
  const alternatives = (p.gate_alternatives || []).map((id) => `[${id}]`);
  const stubStates = (p.allowed_provenance || []).filter((s) => s === "absent" || s === "inferred");
  deny(
    `Refused: ${verb} ${target} needs [${p.id}] answered first` +
    (alternatives.length ? ` - or ${alternatives.join(", ")}, which asks it on the other route` : "") + `.\n\n` +
    `  ${p.asks}\n\n` +
    (unanswered
      ? `It was put in this session and no answer came back: a card that was rejected, dismissed or\n` +
        `left partly blank is not an answer. Ask again rather than writing without one.\n\n`
      : "") +
    `Call AskUserQuestion for "${p.id}" - either metadata.source "${p.id}", or "[${p.id}]" in the\n` +
    `header; either alone is read. Three answers, always:\n` +
    `  - they answer now                      -> provenance human\n` +
    `  - you suggest, they verify later       -> provisional, plus a backlog row naming the point\n` +
    `  - a stub, and you do not guess         -> absent, with a visible gap marker\n\n` +
    (stubStates.length
      ? `With nobody to ask, write the stub instead of a guess: put \`${p.id}: ${stubStates[0]}\` in the\n` +
        `artifact's provenance and leave the gap visible. That passes here and reads as unfinished later.\n`
      : `This one has no stub form: ${p.why || "the answer is a preference, not a fact about the repo."}\n` +
        `It has to be answered by a person, so an unattended run stops here rather than inventing it.\n`) +
    (p.scope === "repository"
      ? `\nThis question belongs to the repository, not to this piece of work: it is asked once, and\n` +
        `docs/adoption-provenance.md is where the answer lives. If it was already answered, the row\n` +
        `has not been committed yet - commit it and this write goes through without asking again.\n`
      : ""),
  );
});
