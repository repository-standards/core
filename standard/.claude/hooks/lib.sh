#!/usr/bin/env bash
# Shared helpers for the PreToolUse guards.

# JSON-escapes its argument on stdout without jq - deny() has to work when jq is the very
# thing that is missing. Denial reasons are literals authored in these scripts, so backslash,
# quote and the whitespace that would otherwise break the string are the whole alphabet - plus,
# where a reason quotes the command, the mark shell_commands puts on an unknown value, shown as $.
json_escape() {
  printf '%s' "$1" \
    | LC_ALL=C sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' \
    | LC_ALL=C tr '\t\r\035' '  $' \
    | LC_ALL=C awk 'BEGIN { ORS = "" } NR > 1 { print "\\n" } { print }'
}

deny() {
  local reason
  reason="$(json_escape "$1" 2>/dev/null)"
  printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"%s"}}\n' \
    "${reason:-Blocked by repository policy: the agent guards need sed, tr and awk, and one of them did not run, so this command was never checked.}"
  exit 0
}

# Fail closed. Without jq, read_command() returns empty, every guard clears its own
# `[ -n "${CMD}" ]` check and exits 0 - a silent pass on exactly the commands these guards
# exist to stop, with nothing printed to say the protection is gone. A guard that cannot
# read the command has not checked it, so it denies instead.
command -v jq >/dev/null 2>&1 || deny "Blocked by repository policy: the agent guards cannot run because 'jq' is not installed, and a guard that cannot read the command has not checked it. Install jq (macOS: brew install jq; Debian/Ubuntu: apt-get install jq - see https://github.com/repository-standards/core/blob/main/docs/method/prerequisites.md) and retry."

# Exit status carries a parse failure the way stdout cannot: a malformed or truncated payload
# and a well-formed call with no command both print nothing, and only jq's own exit code tells
# them apart (0 either way jq actually produced a result, nonzero on a parse error). Callers
# check it before trusting an empty CMD as "nothing to look at" rather than "could not look".
# jq's own parse error goes to stderr and stays there - the caller's denial message names the
# failure in the guard's own words, and a guard invoked outside guards.sh's own stderr
# redirection should not leak jq's diagnostics as if they were part of its verdict.
read_command() {
  jq -r '.tool_input.command // ""' 2>/dev/null
}

# Field separators in what shell_commands prints. A word can hold any printable character, so the
# separators are control characters; \001 and \177 are avoided because bash 3.2 mangles them.
US=$'\037'     # between words
EXTRA=$'\034'  # a word of its own; what follows is text an `echo` substitution would add
DYN=$'\035'    # starts a part whose value is not known here: a variable, a substitution

# Reads a command line the way the shell would and prints each simple command it runs, one per
# line: the command's own name, then every word with its quotes and escapes resolved.
#
# The guards judge words, not text, and both halves of that matter. `git "push" --force` and
# `git push origin "+main"` run exactly what their unquoted spellings run, so a pattern over the
# raw line misses them; and `git commit -m "ban git push --force"` runs none of what it quotes, so
# the same pattern refuses it. After quoting is resolved, the message is one word that is not `git`.
#
# What runs is followed where it is handed on as text: command substitutions, `sh -c`, `eval`,
# `find -exec`, a heredoc or a pipe into a shell, a git alias. Code for another interpreter is not
# shell, so it is flattened to its bare words instead of parsed. A command that only looks at text
# (grep, echo, cat) is not printed, unless a shell reads its output. A heredoc given to anything
# else is data.
#
# A variable resolves to an assignment earlier in the line, else to this process's environment,
# which the Bash tool inherits; anything after a `source` is unknown, because the file was not read.
#
# Callers check the exit status: no output has to mean "nothing to judge", never "awk is missing".
shell_commands() { # shell_commands <command line>
  printf '%s\n' "$1" | LC_ALL=C awk '
  function getc(i) {
    if (i < BASE || i >= BASE + 4096) { BASE = i; BUF = substr(S, i, 8192) }
    return substr(BUF, i - BASE + 1, 1)
  }
  # Consumes and returns the longest run of characters matching re, at least one character.
  function run(re,   t) {
    getc(POS)
    t = substr(BUF, POS - BASE + 1)
    if (match(t, re) == 1) t = substr(t, 1, RLENGTH); else t = substr(t, 1, 1)
    POS += length(t)
    return t
  }
  function base(w) { sub(/^.*\//, "", w); return tolower(w) }
  function add(s) { CUR[FR] = CUR[FR] s; IN[FR] = 1 }
  function cid() { if (!CID[FR]) CID[FR] = ++NC; return CID[FR] }
  function endword(   id) {
    if (IN[FR]) { id = cid(); WD[id, ++NW[id]] = CUR[FR] }
    CUR[FR] = ""; IN[FR] = 0
  }
  function endcmd(   id, i, w, eq) {
    endword()
    id = CID[FR]; CID[FR] = 0
    if (!id) return
    XT[id] = EX[FR]; EX[FR] = ""
    i = (WD[id, 1] ~ /^(export|declare|typeset|local|readonly)$/) ? 2 : 1
    for (w = i; w <= NW[id]; w++) if (WD[id, w] !~ /^[A-Za-z_][A-Za-z0-9_]*=/) break
    if (w > NW[id]) {
      for (w = i; w <= NW[id]; w++) {
        eq = index(WD[id, w], "=")
        VAR[substr(WD[id, w], 1, eq - 1)] = substr(WD[id, w], eq + 1)
      }
    } else if (WD[id, 1] == "source" || WD[id, 1] == ".") { SOURCED = 1; split("", VAR) }
  }
  function var(name, quoted,   v, n, p, i) {
    if (name in VAR) v = VAR[name]
    else if (!SOURCED && (name in ENVIRON)) { v = ENVIRON[name]; gsub(/[\034-\037]/, "", v) }
    else v = DYN name
    if (quoted || v !~ /[ \t\n]/) { add(v); return }
    n = split(v, p, /[ \t\n]+/)
    for (i = 1; i <= n; i++) { if (i > 1) endword(); if (p[i] != "") add(p[i]) }
  }
  # POS is just past the opening. The inner commands are recorded as commands of their own.
  function subst(closer,   from, id, i) {
    add(DYN "(")
    from = NC
    parse(closer)
    for (id = from + 1; id <= NC; id++)
      if (base(WD[id, 1]) ~ /^(echo|printf)$/)
        for (i = 2; i <= NW[id]; i++) EX[FR] = EX[FR] SEP WD[id, i]
  }
  function dollar(quoted,   n, name) {
    n = getc(POS + 1)
    if (n == "(") { POS += 2; subst(")") }
    else if (n == "{") {
      POS += 2; name = ""
      while ((n = getc(POS)) != "" && n != "}") name = name run("^[^}]+")
      POS++
      if (name ~ /^[A-Za-z_][A-Za-z0-9_]*$/) var(name, quoted); else add(DYN name)
    }
    else if (n ~ /[A-Za-z_]/) { POS++; var(run("^[A-Za-z0-9_]+"), quoted) }
    else if (n ~ /[0-9@*#?!$-]/) { POS += 2; add(DYN n) }
    else if (n == SQ && !quoted) { POS += 2; ansi() }
    else { POS++; if (n != "\"" || quoted) add("$") }
  }
  function ansi(   c) {
    IN[FR] = 1
    while ((c = getc(POS)) != "" && c != SQ) {
      if (c == "\\") { c = getc(POS + 1); add(c == "n" ? "\n" : c); POS += 2 }
      else { add(c); POS++ }
    }
    if (c == "") UNTERM = 1; else POS++
  }
  function single(   c) {
    POS++; IN[FR] = 1
    while ((c = getc(POS)) != "" && c != SQ) add(run("^[^" SQ "]+"))
    if (c == "") UNTERM = 1; else POS++
  }
  function dquote(   c, n) {
    POS++; IN[FR] = 1
    while ((c = getc(POS)) != "" && c != "\"") {
      if (c == "\\") {
        n = getc(POS + 1); POS += 2
        if (n != "\n") add(index("$`\"\\", n) ? n : c n)
      }
      else if (c == "$") dollar(1)
      else if (c == "`") { POS++; subst("`") }
      else add(run("^[^\"\\\\$`]+"))
    }
    if (c == "") UNTERM = 1; else POS++
  }
  function heredoc_open(   c, delim, literal, dash) {
    endword()
    POS += 2
    if (getc(POS) == "-") { dash = 1; POS++ }
    while (getc(POS) ~ /[ \t]/) POS++
    while ((c = getc(POS)) != "" && c !~ /[ \t\n;|&<>()]/) {
      if (c == SQ || c == "\"" || c == "\\") literal = 1; else delim = delim c
      POS++
    }
    HP++; HD[HP] = delim; HL[HP] = literal; HT[HP] = dash; HI[HP] = cid()
  }
  function heredoc_bodies(   h, line, body) {
    for (h = HDONE + 1; h <= HP; h++) {
      body = ""
      while (getc(POS) != "") {
        line = ""
        while (getc(POS) != "" && getc(POS) != "\n") line = line run("^[^\n]+")
        POS++
        if (HT[h]) sub(/^\t+/, "", line)
        if (line == HD[h]) break
        body = body line "\n"
      }
      HB[HI[h]] = HB[HI[h]] body
      if (!HL[h] && body ~ /\$\(|`/) enqueue("text", body)
    }
    HDONE = HP
  }
  function redirect(   c, op) {
    if (CUR[FR] !~ /^[0-9]+$/) endword()
    while ((c = getc(POS)) ~ /[<>|&]/ && c != "") { op = op c; POS++ }
    while (getc(POS) ~ /[ \t]/) POS++
    if (op != "<<<") add(op)
  }
  function parse(closer,   c, n, depth) {
    FR++; CUR[FR] = ""; IN[FR] = 0; CID[FR] = 0; EX[FR] = ""
    while ((c = getc(POS)) != "") {
      if (closer != "" && c == closer && !(c == ")" && depth > 0)) { POS++; break }
      n = getc(POS + 1)
      if (c == "\\") { POS += 2; if (n != "\n") add(n) }
      else if (c == SQ) single()
      else if (c == "\"") dquote()
      else if (c == "`") { POS++; subst("`") }
      else if (c == "$") dollar(0)
      else if (c == " " || c == "\t" || c == "\r") { endword(); POS++ }
      else if (c == "\n") { endcmd(); POS++; heredoc_bodies() }
      else if (c == "#" && !IN[FR]) { while (getc(POS) != "" && getc(POS) != "\n") run("^[^\n]+") }
      else if (c == "&" && n == ">") POS++
      else if ((c == "<" || c == ">") && n == "(") { POS += 2; subst(")") }
      else if (c == "<" && n == "<" && getc(POS + 2) != "<") heredoc_open()
      else if (c == "<" || c == ">") redirect()
      else if (c == "(") { endcmd(); depth++; POS++ }
      else if (c == ")") { endcmd(); if (depth > 0) depth--; POS++ }
      else if (c == ";" || c == "|" || c == "&") { endcmd(); POS++ }
      else add(run("^[^\\\\\"`$ \t\r\n#&<>();|" SQ "]+"))
    }
    endcmd()
    FR--
  }
  # Only what an unquoted heredoc expands: its substitutions run, the rest is text.
  function parse_text(   c) {
    FR++; CUR[FR] = ""; IN[FR] = 0; CID[FR] = 0; EX[FR] = ""
    while ((c = getc(POS)) != "") {
      if (c == "\\") POS += 2
      else if (c == "$" && getc(POS + 1) == "(") { POS += 2; subst(")") }
      else if (c == "`") { POS++; subst("`") }
      else if (c == "$") POS++
      else run("^[^\\\\$`]+")
    }
    FR--
  }
  function enqueue(mode, text) { QM[++QN] = mode; QT[QN] = text }
  function flatten(text,   n, l, i, w) {
    gsub(/[][(){},"`]/, " ", text); gsub(SQ, " ", text)
    n = split(text, l, /[;|&\n]+/)
    for (i = 1; i <= n; i++) {
      w = l[i]; gsub(/^[ \t\r]+|[ \t\r]+$/, "", w); gsub(/[ \t\r]+/, SEP, w)
      if (w != "") print "-" SEP w
    }
  }
  function name_at(id,   i, w, prefixed) {
    for (i = 1; i <= NW[id]; i++) {
      w = WD[id, i]
      if (w ~ /^[A-Za-z_][A-Za-z0-9_]*\+?=/ || (prefixed && w ~ /^-/)) continue
      if (base(w) !~ /^(if|then|elif|else|while|until|do|!|\{|time|sudo|env|command|builtin|exec|nohup)$/) return i
      prefixed = 1
    }
    return 0
  }
  function shell_reads_stdin(id,   i, j, w) {
    for (i = 1; i <= NW[id]; i++) {
      w = base(WD[id, i])
      if (w == "ssh" && i == name_at(id)) return 1
      if (w !~ SHELL_RE) continue
      for (j = i + 1; j <= NW[id]; j++) {
        if (WD[id, j] ~ /^-[a-z]*s$/) return 1
        if (WD[id, j] !~ /^([-]|[0-9]*[<>])/) break
      }
      if (j > NW[id]) return 1
    }
    return 0
  }
  function judge(id, piped,   n, i, w, at, name, search, mode, git_exec, out) {
    n = NW[id]
    at = name_at(id); name = at ? base(WD[id, at]) : ""
    search = (name ~ SEARCH_RE) || (name == "git" && WD[id, at + 1] == "grep")
    mode = ""
    for (i = 1; i <= n; i++) {
      w = WD[id, i]
      if (name == "find" && w ~ /^-(exec|ok)(dir)?$/) search = 0
      if (name == "fd" && w ~ /^(-[xX]|--exec(-batch)?)$/) search = 0
      if (name ~ /^[gmn]?awk$/ && w ~ /system[ \t]*\(|\|[ \t]*("|getline)|"[ \t]*\|/) { search = 0; mode = "flat" }
      if (name == "git" && w ~ /^(-x|--exec(=.*)?|foreach|bisect|filter-branch)$/) git_exec = 1
    }
    if (search && !piped) return
    if (search) mode = "shell"
    else if (name == "git") { if (git_exec) mode = "shell" }
    else if (name != "gh" && mode == "")
      for (i = 1; i <= n && mode == ""; i++) {
        w = base(WD[id, i])
        if (w ~ SHELL_RE || w ~ /^(eval|ssh|su|watch|script|parallel)$/ || WD[id, i] ~ /^(-S|--split-string)/) mode = "shell"
        else if (w ~ /^(python[0-9.]*|node|ruby|perl|php|deno|bun|tsx|ts-node|osascript)$/) mode = "flat"
      }
    out = (name == "" ? "-" : name)
    for (i = 1; i <= n; i++) {
      w = WD[id, i]
      if (name == "git" || name == "gh") {
        if (w ~ /^!/) enqueue("shell", substr(w, 2))
        else if (match(w, /^alias\.[^=]+=/)) alias(substr(w, RLENGTH + 1))
        else if (w ~ /^alias\.[^=]+$/ && i < n && WD[id, i + 1] !~ /^!/) alias(WD[id, i + 1])
        if (mode == "shell") sub(/^--exec=/, "", w)
      }
      if (mode != "" && w ~ /[ \t\n;|&]/ && w !~ /^[0-9]*[<>]/) {
        enqueue(mode, w)
        if (mode == "shell") continue
      }
      gsub(/[\t\r\n]/, " ", w)
      out = out SEP w
    }
    if (HB[id] != "" && mode != "") {
      enqueue(mode, HB[id])
      if (mode == "flat") { w = HB[id]; gsub(/[\t\r\n]/, " ", w); out = out SEP w }
    }
    if (XT[id] != "") { w = XT[id]; gsub(/[\t\r\n]/, " ", w); out = out SEP EXTRA w }
    print out
  }
  function alias(v) { enqueue("shell", v ~ /^!/ ? substr(v, 2) : "git " v) }
  { S = S $0 "\n" }
  END {
    SQ = "\047"; SEP = "\037"; EXTRA = "\034"; DYN = "\035"
    SHELL_RE = "^(ba|z|da|k|a|fi)?sh$"
    SEARCH_RE = "^(grep|egrep|fgrep|rg|ag|ack|sed|[gmn]?awk|echo|printf|cat|head|tail|less|more|find|fd|diff|comm|sort|uniq|wc|jq|tr|cut|column|tee)$"
    gsub(/[\034-\037]/, "", S)
    enqueue("shell", S)
    for (q = 1; q <= QN; q++) {
      S = QT[q]; QT[q] = ""; POS = 1; BASE = -9999; UNTERM = 0
      if (QM[q] == "flat") { flatten(S); continue }
      from = NC + 1
      if (QM[q] == "text") parse_text(); else parse("")
      HDONE = HP
      # An open quote at the end means this was not shell after all, so nothing read from it is
      # trusted to be complete.
      if (UNTERM) flatten(S)
      piped = 0
      for (id = from; id <= NC; id++) if (shell_reads_stdin(id)) piped = 1
      last = NC
      for (id = from; id <= last; id++) if (NW[id] > 0) judge(id, piped)
    }
  }'
}

# Sets COMMANDS, or denies: a guard that could not read the command has not checked it.
read_commands() { # read_commands <command line>
  COMMANDS="$(shell_commands "$1")" \
    || deny "Blocked by repository policy: this guard could not split the command into the commands it runs (awk failed), so it was never checked."
}

# Splits a command line into segments on ; && || | & and newlines.
#
# Every guard evaluates segments independently. Judging the whole string lets one harmless segment
# vouch for a dangerous one - `psql -h localhost -c 'select 1' && psql -h prod -c 'DROP TABLE x'`
# reads as local because `localhost` appears somewhere in it.
#
# A lone `&` runs both sides just as `&&` does, so it separates; the `&` of a redirection
# (`2>&1`, `&>log`) does not.
split_segments() {
  printf '%s' "$1" | sed -E 's/(\|\||&&|[;|])/\n/g; s/(^|[^<>])&([^>]|$)/\1\n\2/g'
}

# The same split, except a metacharacter inside quotes is text rather than a separator.
#
# The naive split cuts inside a quoted statement, and the cut separates a write from the host it
# runs against: `psql -c "UPDATE t SET x = 1; SELECT 1" -h prod` becomes one segment holding the
# client and another holding the host, so neither segment is a remote client and the guard says
# nothing. Semicolons inside SQL are ordinary, which makes this a shape anybody writes by accident.
#
# The force-push guard keeps the naive split on purpose: there, quotes carry a commit message
# rather than a statement, and treating an apostrophe in "it's fine" as an opening quote would
# swallow the `git push --force` that follows it.
split_segments_quoted() {
  printf '%s' "$1" | LC_ALL=C awk '
    BEGIN { ORS = ""; sq = 0; dq = 0; esc = 0 }
    {
      n = length($0)
      for (i = 1; i <= n; i++) {
        c = substr($0, i, 1)
        if (esc) { printf "%s", c; esc = 0; continue }
        if (c == "\\" && sq == 0) { esc = 1; printf "%s", c; continue }
        if (c == "'"'"'" && dq == 0) { sq = 1 - sq; printf "%s", c; continue }
        if (c == "\"" && sq == 0) { dq = 1 - dq; printf "%s", c; continue }
        if (sq == 0 && dq == 0) {
          if (c == ";") { printf "\n"; continue }
          if (c == "|") { printf "\n"; if (substr($0, i + 1, 1) == "|") i++; continue }
          if (c == "&" && substr($0, i + 1, 1) == "&") { printf "\n"; i++; continue }
          if (c == "&" && substr($0, i + 1, 1) != ">" && (i == 1 || substr($0, i - 1, 1) !~ /[<>]/)) { printf "\n"; continue }
        }
        printf "%s", c
      }
      # A backslash at end of line continues the command; it does not escape the next line first
      # character, and carrying esc across records would swallow a separator there.
      esc = 0
      printf "\n"
    }'
}

# Tools whose arguments are text to look at, not a command to run. Searching for the phrase
# `gh secret set` is not setting a secret, and a guard that cannot tell the difference denies
# `grep -rn "gh secret set" docs/` - which is how a repository ends up with its own guards
# switched off, or its documentation written through a file tool to dodge them.
SEARCH_CMD_RE='(grep|egrep|fgrep|rg|ag|ack|sed|awk|echo|printf|cat|head|tail|less|more|find|fd|diff|comm|sort|uniq|wc|jq|tr|cut|column|tee)'

# True when the segment's own command is one of those. Leading environment assignments and the
# usual prefixes are stepped over; a command substitution anywhere in the segment disqualifies it,
# because `echo $(gh secret set X --body Y)` really does set the secret.
segment_is_search() { # segment_is_search <segment>
  printf '%s' "$1" | grep -qE '\$\(|`' && return 1
  printf '%s' "$1" \
    | grep -qE "^[[:space:]]*(([A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*|sudo|env|command|nohup|time)[[:space:]]+)*([^[:space:]]*/)?(${SEARCH_CMD_RE}|git[[:space:]]+grep)([[:space:]]|$)"
}

# Matches only when the host ends at the match, so localhost.evil.example.com is not loopback.
LOCAL_HOST_RE='(localhost|127\.0\.0\.1|\[::1\]|::1)([:/[:space:]"'"'"']|$)'

# True when the host a value names is not this machine. A path is a unix-socket directory, which
# cannot be anywhere else; quotes come off first because `-h "localhost"` is ordinary and the
# loopback pattern is anchored where the quote would sit.
host_is_remote() { # host_is_remote <host>
  local host
  host="$(printf '%s' "$1" | sed -E 's/^["'"'"']+//; s/["'"'"']+$//')"
  [ -n "${host}" ] || return 1
  case "${host}" in /*) return 1 ;; esac
  ! printf '%s' "${host}" | grep -qiE "^${LOCAL_HOST_RE}"
}

# The value of the last inline assignment to NAME in the text, quotes stripped; empty when none.
inline_value() { # inline_value <NAME> <text>
  printf '%s\n' "$2" \
    | grep -oE "(^|[[:space:]\"'])$1=[^[:space:]]*" \
    | tail -1 \
    | sed -E "s/^[[:space:]\"']*$1=//; s/^[\"']//; s/[\"']$//"
}

# A segment that is nothing but assignments, exported or bare, and so runs no command of its own.
ASSIGNMENT_ONLY_RE='^[[:space:]]*(export[[:space:]]+)?([A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*[[:space:]]*)+$'

# What NAME is worth to the segments after this one: the value this segment assigns when it
# carries forward, otherwise <previous> unchanged.
#
# Only a segment that is nothing but assignments outlives itself. `export PGHOST=prod; psql ...`
# reaches the client two segments on, and an exported value carries whatever it names. A bare
# `PGHOST=prod` might reach it too (`set -a`, an export further on), so it carries when it names
# something <unsafe_fn> refuses - and does not when it names a local host, because a value nobody
# exported is no evidence about what a later command will read. An inline prefix on some other
# command (`PGHOST=prod psql -c 'select 1'; psql ...`) reaches that command alone, and a search
# pattern that spells an assignment reaches nothing; neither has this segment's shape, so neither
# carries. Never the whole command: that is how a harmless first segment vouches for the rest.
carried_value() { # carried_value <NAME> <segment> <previous> <unsafe_fn>
  local value
  printf '%s' "$2" | grep -qE "${ASSIGNMENT_ONLY_RE}" || { printf '%s' "$3"; return; }
  value="$(inline_value "$1" "$2")"
  [ -n "${value}" ] || { printf '%s' "$3"; return; }
  if printf '%s' "$2" | grep -qE '^[[:space:]]*export[[:space:]]' || "$4" "${value}"; then
    printf '%s' "${value}"
  else
    printf '%s' "$3"
  fi
}
