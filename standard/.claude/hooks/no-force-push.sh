#!/usr/bin/env bash
# Denies force-push and history rewriting. A plain git push is untouched.
set -uo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# Fail closed on a missing or unreadable lib.sh: without it deny() is undefined, read_command
# is undefined, CMD comes out empty and the guard exits 0 - protection gone, nothing printed.
. "${DIR}/lib.sh" || {
  printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"Blocked by repository policy: the agent guard could not load .claude/hooks/lib.sh, so this command was never checked."}}\n'
  exit 0
}

CMD=$(read_command)
# Nonzero here means the payload could not be read at all, not that there was no command to
# read - jq exits 0 on a well-formed call with none. Passing on the first would let a
# malformed or truncated payload through as if it were the second, silently.
[ $? -eq 0 ] || deny "Blocked by repository policy: this guard could not parse its input as JSON, so the command was never checked."
[ -n "${CMD}" ] || exit 0

FORCE_REASON="Blocked by repository policy: never force-push or rewrite published history (--force, --force-with-lease, --force-if-includes, -f, +refspec, --mirror, --prune). A normal git push is allowed. If a force-push is genuinely needed, hand the exact command to a human."
STDIN_REASON="Blocked by repository policy: this push takes its arguments from stdin (xargs, parallel), so nothing could check it for a force-push or a branch deletion. Write the push as a plain command."
DELETE_REASON="Blocked by repository policy: never delete a remote branch (git push --delete, git push -d, git push origin :branch). Whoever still has work based on it loses the ref, and nothing on the remote records that it existed. A normal git push is allowed. If the branch genuinely has to go, hand the exact command to a human."

# git accepts any unambiguous abbreviation of a long option, so the patterns stop at the shortest
# one it takes: `--forc`, `--m`, `--pru` and `--de` are real, and no benign push option starts with
# any of them. A short flag counts anywhere in its cluster (`-qf` and `-fq` are the same push), up
# to an `o`, whose value is the rest of the word. `--mirror` and `--prune` overwrite and delete
# remote refs without any force flag. A lone `:` pushes matching branches and deletes nothing.
judge_push_arg() { # judge_push_arg <word>
  case "$1" in
    --forc*|--m*|--pru*|+?*) deny "${FORCE_REASON}" ;;
    --de*|:?*) deny "${DELETE_REASON}" ;;
    --*) ;;
    -*)
      case "${1%%o*}" in *f*) deny "${FORCE_REASON}" ;; *d*) deny "${DELETE_REASON}" ;; esac ;;
  esac
}

judge_git() { # judge_git <index of the git word>
  local i=$(($1 + 1)) config=""
  while [ "${i}" -lt "${#words[@]}" ]; do
    case "${words[i]}" in
      -c) i=$((i + 1)); config="${config} ${words[i]:-}" ;;
      -C|--git-dir|--work-tree|--namespace|--config-env|--attr-source|--super-prefix) i=$((i + 1)) ;;
      -*) ;;
      *) break ;;
    esac
    i=$((i + 1))
  done
  # Under xargs the rest of the line arrives on stdin, where nothing here can read it: a bare
  # `xargs git` or `xargs git push` may be handed `--force` by the pipe in front of it.
  case "${words[0]##*/}" in
    xargs|parallel) case "${words[i]:-}" in push|send-pack|"") deny "${STDIN_REASON}" ;; esac ;;
  esac
  case "${words[i]:-}" in push|send-pack) ;; *) return 0 ;; esac

  # A refspec or mirror mode handed over as configuration pushes the same way as one on the line.
  if printf '%s' "${config}" | grep -qiE ' remote\.[^=]*\.(push=\+|mirror(=(true|yes|on|1))?( |$))'; then
    deny "${FORCE_REASON}"
  fi

  for ((i = i + 1; i < ${#words[@]}; i++)); do
    case "${words[i]}" in -o|--push-option|--repo|--receive-pack|--exec) i=$((i + 1)); continue ;; esac
    judge_push_arg "${words[i]#"${EXTRA}"}"
  done
}

read_commands "${CMD}"
while IFS="${US}" read -r -a words; do
  [ "${#words[@]}" -gt 0 ] || continue
  # words[0] is the command's own name. gh only ever carries text that mentions git, and git runs
  # itself once; anything else (`timeout 60 git ...`, `xargs git ...`) may run it from any position.
  [ "${words[0]}" != gh ] || continue
  for ((at = 1; at < ${#words[@]}; at++)); do
    case "${words[at]##*/}" in [Gg][Ii][Tt]) ;; *) continue ;; esac
    judge_git "${at}"
    [ "${words[0]}" != git ] || break
  done
done <<EOF
${COMMANDS}
EOF

exit 0
