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
// rather than a write, so this hook reads Bash too: for renames, and for writes that land on a
// gated path without going through the editor. Renaming what a repository already has
// is the single most destructive thing an adoption does, because it looks like tidying: one
// unasked move put seventy-eight files under different names and broke fifty-three links.
// Only paths git already tracks count - a file the adoption itself created a minute ago is
// its own to move. The rest gate something this hook cannot see - a phase boundary, a commit,
// a layout that does not exist yet; the static check and human review carry those.
//
// Reading a command is not running it. What is seen is a path spelled in the command: redirects,
// tee, cp, mv, ln, install, rsync, in-place sed and perl, dd, truncate, download flags, nested
// shells, and an inline script's write call. A script file, a loop variable, a glob, xargs, a
// patch, or a whole directory copied over a gated one is not seen, and passes.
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

import { existsSync, readFileSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { basename, dirname, isAbsolute, join, posix, resolve } from "node:path";

// Core keeps the shipped tree under standard/; an adopting repo unpacks it at the root.
// Try both rather than assume, so the guard behaves the same on either side of adoption.
// A session that has moved into a subdirectory still belongs to the same repository, so the
// declaration is looked for from the working directory first and from the work tree's root next.
const TOP = (() => {
  const r = spawnSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : "";
})();
const POINTS = [
  "standard/.claude/elicitation/points.json",
  ".claude/elicitation/points.json",
].flatMap((p) => (TOP && resolve(TOP) !== resolve(".") ? [p, join(TOP, p)] : [p]));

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
  const WRITE_TOOLS = ["Write", "Edit", "MultiEdit", "NotebookEdit"];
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

  // Stands in for whatever a command leaves to the shell to work out. No path can contain it.
  const UNKNOWN = "\0";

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
  // checkout of the standard and writes into a different tree, so it spells the move as
  // `git -C <target> mv`, after a `cd`, or with absolute paths. Asking git here about a path
  // over there gets "untracked" for everything - the answer that waves the whole thing through.
  const tracked = (abs) => Boolean(abs) && !abs.includes(UNKNOWN) && existsSync(dirname(abs))
    && spawnSync("git", ["-C", dirname(abs), "ls-files", "--error-unmatch", "--", basename(abs)], { encoding: "utf8" }).status === 0;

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
  const dirOf = (path) => {
    let dir = dirname(resolve(path));
    while (dir !== "/" && !existsSync(dir)) dir = dirname(dir);
    return dir;
  };

  // One pass over a shell command, collecting the tracked paths it moves and the paths it
  // writes. Command by command, like the other guards here, so a harmless one chained in front
  // cannot vouch for the next. Quotes and heredoc bodies are read as data: a commit message or a
  // document quoting `> backlog.md` writes nothing. `cd`, `git -C` and plain assignments are
  // followed because they decide whose tree a relative path belongs to; what cannot be resolved
  // stays UNKNOWN rather than being guessed.
  const readShell = (command) => {
    const moves = [], writes = [];
    const at = (path, cwd) =>
      path.startsWith(UNKNOWN) || (cwd === null && !isAbsolute(path)) ? null : resolve(cwd ?? "/", path);
    const isDir = (abs) => { try { return statSync(abs).isDirectory(); } catch { return false; } };
    const plain = (args) => args.filter((a) => a && !a.startsWith("-"));

    // The files an in-place edit rewrites, without the script that says how.
    const edited = (args) => {
      const files = [];
      let script = false;
      for (let n = 0; n < args.length; n++) {
        if (/^-\w*[ef]$/.test(args[n])) { script = true; n++; }
        else if (args[n].startsWith("--expression=")) script = true;
        else if (args[n] && !args[n].startsWith("-")) files.push(args[n]);
      }
      return script ? files : files.slice(1);
    };

    // Inline scripts: a literal path, or a name last assigned one, as the target of a write call.
    const scan = (code, put) => {
      const literals = [...code.matchAll(/\b(\w+)\s*=\s*(?:(?:pathlib\.)?Path\(\s*)?(["'`])([^"'`\n]+)\2/g)];
      const ARG = "(?:([\"'`])([^\"'`\\n]+)\\1|([A-Za-z_]\\w*))";
      for (const call of [
        `\\b(?:writeFile|appendFile|writeTextFile)(?:Sync)?\\(\\s*${ARG}`,
        `\\b(?:createWriteStream|Bun\\.write|File\\.write|IO\\.write)\\(\\s*${ARG}`,
        `\\b(?:copyFile|cp|rename)(?:Sync)?\\([^,()]+,\\s*${ARG}`,
        `\\b(?:shutil\\.\\w+|os\\.rename|os\\.replace)\\([^,()]+,\\s*${ARG}`,
        `\\bopen\\(\\s*${ARG}\\s*,\\s*(?:mode\\s*=\\s*)?["'][rbt]*[wax+]`,
        `\\bopen\\(?[^,()]+,\\s*["']\\+?>{1,2}[^"',]*["']\\s*,\\s*${ARG}`,
        `\\bPath\\(\\s*${ARG}\\s*\\)\\.(?:write_text|write_bytes)\\(`,
        `()()\\b([A-Za-z_]\\w*)\\.(?:write_text|write_bytes)\\(`,
      ]) {
        for (const m of code.matchAll(new RegExp(call, "g"))) {
          const path = m[2] || literals.findLast((l) => l[1] === m[3] && l.index < m.index)?.[3];
          if (path) put(path);
        }
      }
    };

    // Returns the index after the `)` that closes a nested command, or the end of the text.
    const run = (src, state, start = 0, nested = false) => {
      if (state.depth > 8) return src.length;
      const inner = () => ({ ...state, vars: { ...state.vars }, depth: state.depth + 1 });
      const outer = [], heredocs = [], later = [];
      let i = start, word = null;
      let pipe = { bodies: [] };
      let cmd = { words: [], out: [], wants: null };

      const expand = () => {
        if (src[i] === "`") {
          const end = src.indexOf("`", i + 1);
          run(src.slice(i + 1, end < 0 ? src.length : end), inner());
          i = end < 0 ? src.length : end + 1;
          return UNKNOWN;
        }
        if (src[i + 1] === "(") {
          const from = i + 2;
          i = run(src, inner(), from, true);
          const text = src.slice(from, i - 1).trim();
          if (text === "pwd") return state.cwd ?? UNKNOWN;
          if (text === "git rev-parse --show-toplevel") return (state.cwd && rootOf(state.cwd)) || UNKNOWN;
          return UNKNOWN;
        }
        const m = /^\$(?:\{(\w+)\}|\{[^}]*\}|([A-Za-z_]\w*)|[\d?$@*#!-])/.exec(src.slice(i, i + 200));
        if (!m) { i++; return /["']/.test(src[i] || "") ? "" : "$"; }
        i += m[0].length;
        const name = m[1] || m[2];
        if (!name) return UNKNOWN;
        if (name === "PWD") return state.cwd ?? UNKNOWN;
        return state.vars[name] ?? process.env[name] ?? UNKNOWN;
      };

      const endWord = () => {
        if (word === null) return;
        const w = word, wants = cmd.wants;
        word = null;
        cmd.wants = null;
        if (wants === null) cmd.words.push(w);
        else if (wants === "file" || (wants === "fd" && !/^(\d+|-)$/.test(w))) cmd.out.push(w);
        else if (wants === "text") pipe.bodies.push(w);
        else if (wants.heredoc) heredocs.push({ delimiter: w, tabs: wants.tabs, pipe });
      };

      const endCmd = () => {
        endWord();
        const { words, out } = cmd;
        cmd = { words: [], out: [], wants: null };
        const here = pipe, ctx = inner();
        const put = (path) => writes.push({ path, abs: at(path, ctx.cwd), pipe: here });
        const assign = (list) => {
          for (const a of list) {
            const m = /^([A-Za-z_]\w*)=([^]*)$/.exec(a);
            if (m) state.vars[m[1]] = m[2];
          }
        };
        for (const o of out) put(o);

        let k = 0;
        for (; k < words.length; k++) {
          if (/^[A-Za-z_]\w*=/.test(words[k])) continue;
          if (!/^(?:if|then|elif|else|do|while|until|!|\{|\}|time|exec|command|builtin|nohup|sudo|env)$/.test(words[k])) break;
          while (words[k + 1]?.startsWith("-")) k++;
        }
        if (k === words.length) { assign(words); return; }
        let name = basename(words[k]), args = words.slice(k + 1), cwd = ctx.cwd, git = false;
        if (name === "git") {
          for (; args[0]?.startsWith("-"); args = args.slice(1)) {
            if (args[0] === "-C") { cwd = at(args[1] || "", cwd); args = args.slice(1); }
            else if (args[0] === "-c") args = args.slice(1);
          }
          if (args[0] !== "mv") return;
          name = "mv";
          git = true;
          args = args.slice(1);
        }

        if (/^(?:export|declare|local|readonly|typeset)$/.test(name)) assign(args);
        else if (name === "cd" || name === "pushd") {
          const to = args.find((a) => a === "-" || !a.startsWith("-"));
          state.cwd = to === "-" ? null : at(to ?? process.env.HOME ?? UNKNOWN, cwd);
        } else if (name === "popd") state.cwd = null;
        else if (name === "echo" || name === "printf") here.bodies.push(args.join(" ").replace(/\\n/g, "\n"));
        else if (name === "tee" || name === "truncate") plain(args).forEach(put);
        else if (name === "dd") args.filter((a) => a.startsWith("of=")).forEach((a) => put(a.slice(3)));
        else if (/^g?sed$/.test(name) && args.some((a) => /^-[nErsuz]*i|^--in-place/.test(a))) edited(args).forEach(put);
        else if (/^(?:curl|wget|sort)$/.test(name)) {
          const flag = name === "wget" ? /^(?:-O|--output-document)(?:=(.+))?$/ : /^(?:-o|--output)(?:=(.+))?$/;
          args.forEach((a, n) => { const m = flag.exec(a); if (m && (m[1] || args[n + 1])) put(m[1] || args[n + 1]); });
        } else if (/^(?:cp|mv|ln|install|rsync)$/.test(name)) {
          if (name === "install" && args.includes("-d")) return;
          // `mv -t DIR src...` names its destination first, attached or detached, so the usual
          // last-argument rule would read the only source as a destination. rsync's -t is --times.
          const operands = [];
          let into = null;
          for (let n = 0; n < args.length; n++) {
            const a = args[n];
            if (a === "--") { operands.push(...args.slice(n + 1)); break; }
            if (name !== "rsync" && (a === "-t" || a === "--target-directory")) into = args[++n] ?? "";
            else if (name !== "rsync" && a.startsWith("--target-directory=")) into = a.slice(19);
            else if (name !== "rsync" && /^-t./.test(a)) into = a.slice(2);
            else if ((name === "install" && /^-[mogS]$/.test(a)) || (name === "rsync" && a === "-e")) n++;
            else if (a && !a.startsWith("-")) operands.push(a);
          }
          const dest = into ?? operands.pop();
          let sources = operands;
          if (name === "mv") {
            const own = sources.filter((x) => tracked(at(x, cwd)));
            for (const path of own) if (!moves.some((m) => m.abs === at(path, cwd))) moves.push({ path, abs: at(path, cwd) });
            sources = git ? [] : sources.filter((x) => !own.includes(x));
          }
          if (!dest || !sources.length || (name === "rsync" && /^[^/]+:/.test(dest))) return;
          const directory = into !== null || operands.length > 1 || dest.endsWith("/") || isDir(at(dest, cwd));
          if (directory) sources.forEach((x) => put(join(dest, basename(x))));
          else put(dest);
        } else if (name === "eval") {
          run(args.join(" "), ctx);
          state.cwd = ctx.cwd;
          state.vars = ctx.vars;
        }
        else if (/^(?:ba|z|da|k)?sh$/.test(name)) {
          const c = args.findIndex((a) => /^-[a-z]*c$/.test(a));
          if (c >= 0) run(args[c + 1] || "", ctx);
          else if (!plain(args).length || args.includes("-s")) later.push(() => here.bodies.forEach((b) => run(b, ctx)));
        } else if (/^(?:node|nodejs|deno|bun|python[\d.]*|ruby|perl)$/.test(name)) {
          if (name === "perl" && args.some((a) => /^-[pnlaw0]*i/.test(a))) edited(args).forEach(put);
          const e = args.findIndex((a) => /^(?:-\w*[ecp]|--eval|--print|eval)$/.test(a));
          if (e >= 0) { here.bodies.push(args[e + 1] || ""); scan(args[e + 1] || "", put); }
          else if (!plain(args).length || args.includes("-")) later.push(() => here.bodies.forEach((b) => scan(b, put)));
        }
      };
      const endPipe = () => { endCmd(); pipe = { bodies: [] }; };

      while (i < src.length) {
        const c = src[i], two = src.slice(i, i + 2);
        if (c === "\\") {
          if (src[i + 1] !== "\n") word = (word ?? "") + (src[i + 1] ?? "");
          i += 2;
        } else if (c === "'") {
          const end = src.indexOf("'", i + 1);
          word = (word ?? "") + src.slice(i + 1, end < 0 ? src.length : end);
          i = end < 0 ? src.length : end + 1;
        } else if (c === '"') {
          word ??= "";
          for (i++; i < src.length && src[i] !== '"';) {
            if (src[i] === "\\" && /["\\$`\n]/.test(src[i + 1] || "")) { word += src[i + 1] === "\n" ? "" : src[i + 1]; i += 2; }
            else if (src[i] === "$" || src[i] === "`") word += expand();
            else word += src[i++];
          }
          i++;
        } else if (c === "$" || c === "`") {
          const value = expand();
          word = (word ?? "") + value;
        } else if (c === "#" && word === null) {
          const end = src.indexOf("\n", i);
          i = end < 0 ? src.length : end;
        } else if (c === "~" && word === null && /^~(?:[/\s;&|)]|$)/.test(two)) {
          word = process.env.HOME ?? UNKNOWN;
          i++;
        } else if (c === " " || c === "\t" || c === "\r") {
          endWord();
          i++;
        } else if (c === "\n") {
          endPipe();
          i++;
          for (const h of heredocs.splice(0)) {
            const body = [];
            while (i < src.length) {
              const end = src.indexOf("\n", i) < 0 ? src.length : src.indexOf("\n", i);
              const text = h.tabs ? src.slice(i, end).replace(/^\t+/, "") : src.slice(i, end);
              i = end + 1;
              if (text === h.delimiter) break;
              body.push(text);
            }
            h.pipe.bodies.push(body.join("\n"));
          }
        } else if (two === ">(" || two === "<(") {
          endWord();
          i = run(src, inner(), i + 2, true);
          word = UNKNOWN;
        } else if (c === ">" || c === "<" || two === "&>") {
          if (word !== null && /^\d+$/.test(word)) word = null;
          endWord();
          const op = /^(?:&>>?|>>|>\||>&|>|<<<|<<-|<<|<&|<>|<)/.exec(src.slice(i, i + 3))[0];
          i += op.length;
          cmd.wants = op === ">&" ? "fd"
            : op === "<<<" ? "text"
            : op.startsWith("<<") ? { heredoc: true, tabs: op === "<<-" }
            : op.startsWith("<") ? "input" : "file";
        } else if (c === "(") {
          endCmd();
          outer.push({ cwd: state.cwd, vars: { ...state.vars } });
          i++;
        } else if (c === ")") {
          endPipe();
          i++;
          if (outer.length) Object.assign(state, outer.pop());
          else if (nested) break;
        } else if (c === "|" && two !== "||") {
          endCmd();
          i += two === "|&" ? 2 : 1;
        } else if (c === ";" || c === "&" || c === "|") {
          endPipe();
          i++;
        } else {
          word = (word ?? "") + c;
          i++;
        }
      }
      endPipe();
      for (const task of later) task();
      return i;
    };
    run(command, { cwd: process.cwd(), vars: {}, depth: 0 });
    return { moves, writes };
  };

  const pointsFor = (path) => (declared.points || []).filter((p) => (p.gate_globs || []).some((g) => rx(g).test(path)));
  // What this call would touch: each path, whose it is, what gates it, and the text going in.
  let touched;
  if (tool === "Bash") {
    const { moves, writes } = readShell(String(call.tool_input?.command || ""));
    const renames = (declared.points || []).filter((p) => p.gate_renames);
    touched = [
      ...moves.map((m) => ({ label: m.path, abs: m.abs, points: renames, text: "", verb: "moving" })),
      ...writes.map((w) => ({
        label: w.path.replaceAll(UNKNOWN, "<?>"), abs: w.abs, verb: "writing",
        points: pointsFor(w.abs ?? posix.normalize(w.path)), text: w.pipe.bodies.join("\n"),
      })),
    ];
  } else {
    const path = String(call.tool_input?.file_path ?? call.tool_input?.notebook_path ?? "").replace(/\\/g, "/");
    if (!path) allow();
    touched = [{
      label: path, abs: resolve(path), verb: "writing",
      // Both spellings: as given, and resolved, so a relative path written from a subdirectory
      // is the same file it would be from the root.
      points: [...new Set([...pointsFor(posix.normalize(path)), ...pointsFor(resolve(path))])],
      text: String(call.tool_input?.content ?? call.tool_input?.new_string ?? call.tool_input?.new_source
        ?? (call.tool_input?.edits ?? []).map((e) => e?.new_string ?? "").join("\n")),
    }];
  }
  touched = touched.filter((t) => t.points.length);
  if (!touched.length) allow();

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
  const DRIVES_ADOPTIONS = existsSync("standard/.claude/elicitation/points.json")
    && existsSync("standard/.claude/hooks/elicitation-guard.mjs");
  const here = rootOf(".");
  // A path the command leaves unresolved is taken as this repository's own, except in a driving
  // checkout, where the likelier owner is the target: there it belongs to no tree and no ledger
  // speaks for it. NOWHERE is never a directory, so every read under it comes back empty.
  const NOWHERE = "/dev/null";
  for (const t of touched) t.root = t.abs ? rootOf(dirOf(t.abs)) : DRIVES_ADOPTIONS ? NOWHERE : here;
  // Shell commands copy things aside all the time. A scratch copy outside every repository is
  // nobody's record, whatever its name.
  if (tool === "Bash" && here) touched = touched.filter((t) => t.root);
  if (!touched.length) allow();
  const ownerRoots = touched.map((t) => t.root);
  const sameTree = ownerRoots.every((r) => r === ownerRoots[0]);
  const ownerRoot = sameTree ? ownerRoots[0] : null;
  if (DRIVES_ADOPTIONS && here && ownerRoot === here) allow();

  // Two places a declaration can live, and both count. The ledger is the real record - one
  // table a reviewer reads in a single pass - and the content of the write itself is the
  // bootstrap case, for the write that creates the ledger or precedes it.
  const LEDGERS = ["docs/adoption-provenance.md", "standard/docs/adoption-provenance.md"];
  const under = (f) => (ownerRoot ? `${ownerRoot}/${f}` : f);
  const ledger = !sameTree ? "" : LEDGERS
    .map((f) => { try { return readFileSync(under(f), "utf8"); } catch { return ""; } })
    .join("\n");
  // Three spellings, one pattern: YAML `id: state`, JSON `"id": "state"`, and the ledger's
  // `| \`id\` | state |`. A repo should not have to learn a notation to be honest.
  const declares = (written, id, state) => {
    const k = id.replace(/\./g, "\\.");
    return new RegExp(`(^|[\\s"'])${k}["']?\\s*:\\s*["']?${state}\\b`, "m").test(written)
      || new RegExp(`\\|\\s*\`?${k}\`?\\s*\\|\\s*${state}\\s*\\|`, "m").test(written);
  };
  const stubbed = (p, text) =>
    (p.allowed_provenance || []).some((state) => state !== "human" && state !== "provisional" && declares(`${text}\n${ledger}`, p.id, state));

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
  // Path by path: a stub declared in one file says nothing about the next.
  for (const t of touched) t.unmet = t.points.filter((p) => !routes(p).some((q) => stubbed(q, t.text) || settled(q)));
  const open = touched.filter((t) => t.unmet.length);
  const unmet = [...new Set(open.flatMap((t) => t.unmet))];
  if (!unmet.length) allow();
  const target = [...new Set(open.map((t) => t.label))].join(", ");
  const verb = open[0].verb;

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
