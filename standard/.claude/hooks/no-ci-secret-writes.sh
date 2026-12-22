#!/usr/bin/env bash
# Denies changes to CI secrets and variables.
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

refuse() {
  deny "Blocked by repository policy: CI secrets and variables are not edited from here. Rotating or changing one is a deliberate human action in the repository settings."
}

# The collection has to be a segment of the API path. Matched anywhere in the command, opening an
# issue titled "rotate secrets" reads as rotating one.
API_PATH_RE='(^|/)(secrets|variables)([/?]|$)'
OWNER_PATH_RE='(^|/)(repos|repositories|orgs|user)/'
WRITE_METHOD_RE='([Pp][Uu][Tt]|[Pp][Oo][Ss][Tt]|[Pp][Aa][Tt][Cc][Hh]|[Dd][Ee][Ll][Ee][Tt][Ee])$'
HTTP_METHOD_RE="^(-[a-zA-Z]*X|--request=|--method=)?${WRITE_METHOD_RE}"
HTTP_BODY_RE='^(-[a-zA-Z]*[dFT]|-d.+|--(data|json|form|upload-file|post-data|post-file|body-data|body-file).*)$'

judge_gh() { # judge_gh <index of the gh word>
  local i word method="" fields=0 bare
  bare=()
  for ((i = $1 + 1; i < ${#words[@]}; i++)); do
    word="${words[i]}"
    case "${word}" in
      -X|--method) i=$((i + 1)); method="${words[i]:-}" ;;
      -X*|--method=*) method="${word#-X}"; method="${method#*=}" ;;
      -f|-F|--field|--raw-field|--input) fields=1; i=$((i + 1)) ;;
      -f*|-F*|--field=*|--raw-field=*|--input=*) fields=1 ;;
      -R|--repo|--hostname|-H|--header|-q|--jq|-t|--template|-p|--preview|--cache) i=$((i + 1)) ;;
      -*) ;;
      *) bare+=("${word}") ;;
    esac
  done
  # Under xargs the rest of the line arrives on stdin, where nothing here can read it, so only a
  # line that already names a read is let through.
  case "${words[0]##*/}" in
    xargs|parallel)
      case "${bare[0]:-}" in
        "") refuse ;;
        secret|variable) case "${bare[1]:-}" in list|get) ;; *) refuse ;; esac ;;
        api) if [ -z "${bare[1]:-}" ] || [[ "${bare[1]}" =~ ${API_PATH_RE} ]]; then refuse; fi ;;
      esac ;;
  esac
  case "${bare[0]:-}" in
    secret|variable)
      case "${bare[1]:-}" in set|delete|remove) refuse ;; esac ;;
    api)
      # gh sends a POST as soon as a field is given, unless a method is named.
      [ -n "${method}" ] || [ "${fields}" = 0 ] || method=POST
      if [[ "${method}" =~ ^${WRITE_METHOD_RE} && "${bare[1]:-}" =~ ${API_PATH_RE} ]]; then refuse; fi ;;
  esac
}

# The same endpoint without gh. Only a path under a repository, organization or user counts, so
# another service with a /secrets route is not this guard's business.
judge_http() { # judge_http <index of the client word>
  local i word target=0 write=0
  for ((i = $1 + 1; i < ${#words[@]}; i++)); do
    word="${words[i]}"
    if [[ "${word}" =~ ${OWNER_PATH_RE} && "${word}" =~ ${API_PATH_RE} ]]; then
      target=1
    elif [[ "${word}" =~ ${HTTP_METHOD_RE} || "${word}" =~ ${HTTP_BODY_RE} ]]; then
      write=1
    fi
  done
  if [ "${target}${write}" = 11 ]; then refuse; fi
}

read_commands "${CMD}"
while IFS="${US}" read -r -a words; do
  [ "${#words[@]}" -gt 0 ] || continue
  # words[0] is the command's own name. git only ever carries text that mentions gh, and gh runs
  # itself once; anything else (`find -exec gh`, `xargs gh`) may run it from any position.
  [ "${words[0]}" != git ] || continue
  for ((at = 1; at < ${#words[@]}; at++)); do
    case "${words[at]##*/}" in
      [Gg][Hh]) judge_gh "${at}"; [ "${words[0]}" != gh ] || break ;;
      curl|wget|http|https|xh) judge_http "${at}" ;;
    esac
  done
done <<EOF
${COMMANDS}
EOF

exit 0
