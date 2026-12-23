#!/usr/bin/env bash
#
# Checks every guard in .claude/hooks/ denies and allows what it should.
# A broken guard is silent - the hooks only emit output on a denial - so this is the only signal.
#
#   bash scripts/verifyAgentGuards.sh

set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HOOKS="${ROOT}/.claude/hooks"
FAILURES=0

command -v jq >/dev/null 2>&1 || { echo "jq is required (brew install jq)" >&2; exit 2; }

payload() { jq -Rn --arg c "$1" '{tool_input:{command:$c}}'; }

# Scores one guard invocation. Any output used to count as a denial, which scored two failures as
# passes: a guard emitting JSON that is not the deny shape (Claude Code ignores it and runs the
# command) read as `ok DENY`, and a guard with a syntax error - stderr, empty stdout, nonzero exit -
# read as `ok allow` against every allow assertion in this file. So a denial now has to be
# well-formed deny JSON, and a nonzero exit or any stderr is its own failure rather than a verdict.
#
# Prints one of: DENY, allow, or BROKEN:<why>.
score() { # score <script> <command>
  local script="$1" cmd="$2" out rc err errtext
  err="$(mktemp)"
  out="$(payload "${cmd}" | "${HOOKS}/${script}" 2>"${err}")"
  rc=$?
  errtext="$(cat "${err}")"
  rm -f "${err}"

  if [ "${rc}" -ne 0 ]; then printf 'BROKEN:exit %s' "${rc}"; return; fi
  if [ -n "${errtext}" ]; then printf 'BROKEN:stderr %s' "${errtext%%$'\n'*}"; return; fi
  if [ -z "${out}" ]; then printf 'allow'; return; fi
  if printf '%s' "${out}" \
    | jq -e '.hookSpecificOutput.permissionDecision == "deny"' >/dev/null 2>&1; then
    printf 'DENY'
  else
    printf 'BROKEN:output is not a deny verdict: %s' "${out%%$'\n'*}"
  fi
}

# Same shape as score(), for a case that has to bypass payload() to be malformed at all: JSON
# it cannot build. jq's own parse error goes to lib.sh's own stderr redirect now, not here, so
# this does not need score()'s errtext handling to tell a real parse failure from a broken guard.
score_raw() { # score_raw <script> <raw-stdin>
  local script="$1" raw="$2" out rc
  out="$(printf '%s' "${raw}" | "${HOOKS}/${script}" 2>/dev/null)"
  rc=$?
  if [ "${rc}" -ne 0 ]; then printf 'BROKEN:exit %s' "${rc}"; return; fi
  if [ -z "${out}" ]; then printf 'allow'; return; fi
  if printf '%s' "${out}" \
    | jq -e '.hookSpecificOutput.permissionDecision == "deny"' >/dev/null 2>&1; then
    printf 'DENY'
  else
    printf 'BROKEN:output is not a deny verdict: %s' "${out%%$'\n'*}"
  fi
}

check() { # check <script> <DENY|allow> <command>
  local script="$1" expect="$2" cmd="$3" got label
  got="$(score "${script}" "${cmd}")"
  # A command with newlines in it would break the one-line-per-case listing.
  label="$(printf '%s' "${cmd}" | awk 'BEGIN { ORS = "" } NR > 1 { print "\\n" } { print }')"
  if [ "${got}" = "${expect}" ]; then
    printf '  ok   %-5s %s\n' "${got}" "${label}"
  else
    printf '  FAIL expected %s, got %s: %s\n' "${expect}" "${got}" "${label}"
    FAILURES=$((FAILURES + 1))
  fi
}

assert() { # assert <what> <expected> <actual>
  if [ "$2" = "$3" ]; then
    printf '  ok   %-5s %s\n' "$2" "$1"
  else
    printf '  FAIL expected %s, got %s: %s\n' "$2" "$3" "$1"
    FAILURES=$((FAILURES + 1))
  fi
}

DB=no-remote-db-writes.sh
echo "== remote-database write guard: malformed payload fails closed"
# Truncated mid-object: valid JSON and "no command" both parse as an empty CMD, and only jq's
# exit code (checked in lib.sh's read_command, not the empty string itself) tells this apart
# from either. A guard that let this through would pass the exact payload shape a truncated
# hook invocation actually produces.
assert "DB guard denies a payload that does not parse as JSON" \
  DENY "$(score_raw "${DB}" '{"tool_input":{"command":"psql -h prod')"
echo "== remote-database write guard"
check "${DB}" DENY  'psql -h prod-db.example.com -U admin -c "DELETE FROM users"'
check "${DB}" DENY  "psql -h prod-db.example.com -U admin -f migration.sql"
check "${DB}" DENY  "echo -h prod-db.example.com -c 'DELETE FROM users' | xargs psql"
check "${DB}" DENY  "cat hosts.txt | xargs -I{} psql -h {} -c 'DROP TABLE t'"
check "${DB}" allow "cat ids.txt | xargs -I{} psql -h localhost -c 'DELETE FROM t WHERE id = {}'"
check "${DB}" allow "git ls-files | xargs grep psql"
check "${DB}" DENY  "psql postgresql://admin:pw@prod-db.example.com/db -c 'CREATE TABLE t (id int)'"
check "${DB}" DENY  "psql -h prod-db.example.com -d db < schema.sql"
check "${DB}" DENY  "psql -h 10.0.0.5 -c 'TRUNCATE landlord_rollout_state'"
# A local segment must not vouch for a remote one in the same command line.
check "${DB}" DENY  "psql -h localhost -c 'select 1' && psql -h prod-db.example.com -c 'DROP TABLE users'"
# A hostname that merely starts with localhost is not loopback.
check "${DB}" DENY  "psql postgresql://u:p@localhost.evil.example.com:5432/prod -c 'DROP TABLE users'"
check "${DB}" allow "psql -h prod-db.example.com -U admin -c 'SELECT count(*) FROM users'"
check "${DB}" allow "psql -h localhost -p 55432 -c 'TRUNCATE t'"
check "${DB}" allow "psql -h 127.0.0.1 -c 'CREATE TABLE t (id int)'"
check "${DB}" allow "psql postgresql://postgres:postgres@localhost:55432/console -c 'TRUNCATE t'"
check "${DB}" allow "docker exec console-e2e-db psql -U postgres -c 'DROP TABLE t'"
# A unix-socket directory cannot be anywhere but this machine.
check "${DB}" allow "psql -h /var/run/postgresql -c 'TRUNCATE t'"
# curl's -H is not psql's -h: a local psql whose argument came from curl is still local.
check "${DB}" allow "psql -h localhost -f <(curl -sS -H 'Host: files.example.com' https://files.example.com/schema.sql)"

# The verb and the host in different segments. None of these is an attack shape - a pipe, a
# backslash line-wrap and a heredoc are how anyone writes a long command - and every one of them
# turned the guard off while the rest of this file stayed green. The line-wrap is the one that
# matters: formatting a psql call for readability disabled the control, and because the guard only
# prints on denial, nothing said so.
echo "== remote-database write guard: host and verb in different segments"
check "${DB}" DENY  'echo "DROP TABLE users" | psql -h prod-db.example.com'
check "${DB}" DENY  $'psql -h prod-db.example.com \\\n  -c "DROP TABLE users"'
check "${DB}" DENY  $'psql -h prod-db.example.com <<SQL\nDROP TABLE users;\nSQL'
check "${DB}" DENY  $'mysql -h prod-db.example.com \\\n  -e "DROP TABLE users"'
# Still allowed: nothing in the command line reaches a remote database.
check "${DB}" allow $'psql -h localhost \\\n  -c "DROP TABLE users"'
check "${DB}" allow 'cat schema.sql | psql -h 127.0.0.1'

# Ordinary spellings of the same call. Each one used to make the client or the host invisible.
echo "== remote-database write guard: client and host spellings"
check "${DB}" DENY  '/usr/local/bin/psql -h prod-db.example.com -c "DROP TABLE users"'
check "${DB}" DENY  "bash -c \"psql -h prod-db.example.com -c 'DROP TABLE users'\""
check "${DB}" DENY  'psql -hprod-db.example.com -c "DROP TABLE users"'
check "${DB}" DENY  'psql --host=prod-db.example.com -c "DROP TABLE users"'
check "${DB}" DENY  'PGHOST=prod-db.example.com psql -c "DROP TABLE users"'
check "${DB}" DENY  'PGHOSTADDR=10.0.0.5 psql -c "DROP TABLE users"'
check "${DB}" DENY  $'export PGHOST=prod-db.example.com\npsql -c "DROP TABLE users"'
check "${DB}" DENY  'psql "host=prod-db.example.com dbname=app" -c "DROP TABLE users"'
check "${DB}" DENY  'psql -h "prod-db.example.com" -c "DROP TABLE users"'
# An explicit host beats the environment, because psql resolves it that way too.
check "${DB}" allow 'PGHOST=prod-db.example.com psql -h localhost -c "DROP TABLE users"'
check "${DB}" allow 'PGHOST=localhost psql -c "DROP TABLE users"'
# The environment reaches a client from the segment that exports it, or from a bare assignment
# that names a remote host - and from nowhere else. Read from the whole command, a search for
# the assignment is a remote client, and an early local assignment vouches for a later client
# that never saw it.
check "${DB}" DENY  'export PGHOST=prod-db.example.com; psql -c "DROP TABLE users"'
check "${DB}" DENY  $'PGHOST=prod-db.example.com\npsql -c "DROP TABLE users"'
check "${DB}" allow 'grep -rn "PGHOST=prod-db.example.com" docs/; psql -c "DROP TABLE t"'
check "${DB}" allow 'export PGHOST=prod-db.example.com; PGHOST=localhost psql -c "DROP TABLE t"'
# A lone `&` runs both sides too, so a search or a local client before it vouches for nothing;
# the `&` of a redirection is not a separator.
check "${DB}" DENY  'grep -rn "DROP TABLE" docs/ & psql -h prod-db.example.com -c "DROP TABLE t"'
check "${DB}" DENY  'psql -h localhost -c "select 1" & psql -h prod-db.example.com -c "DROP TABLE t"'
check "${DB}" DENY  'psql -h localhost -c "select 1"&psql -h prod-db.example.com -c "DROP TABLE t"'
check "${DB}" allow 'psql -h localhost -c "DROP TABLE t" 2>&1 | tail -5'
check "${DB}" allow 'psql -h localhost -c "DROP TABLE t" &> out.log'
# Quoting a local host does not make it remote.
check "${DB}" allow 'psql -h "localhost" -c "TRUNCATE t"'
check "${DB}" allow "psql -h '127.0.0.1' -c \"DROP TABLE t\""

# What the SQL is cannot be read out of a command substitution, and a guard that cannot read the
# command has not checked it - the same reasoning that makes a missing jq a denial.
echo "== remote-database write guard: unreadable SQL fails closed"
check "${DB}" DENY  'psql -h prod-db.example.com -c "$(cat migration.sql)"'
check "${DB}" DENY  'psql -h prod-db.example.com -c "`cat migration.sql`"'
check "${DB}" allow 'psql -h localhost -c "$(cat migration.sql)"'

# Verbs that write without appearing to. Kept narrow - `comment on`, not the word `comment`, so a
# remote SELECT over a column named comment is still a read.
echo "== remote-database write guard: less obvious write verbs"
check "${DB}" DENY  'psql -h prod-db.example.com -c "REASSIGN OWNED BY a TO b"'
check "${DB}" DENY  "psql -h prod-db.example.com -c \"COMMENT ON TABLE users IS 'x'\""
check "${DB}" DENY  'psql -h prod-db.example.com -c "SELECT pg_terminate_backend(1)"'
check "${DB}" allow 'psql -h prod-db.example.com -c "SELECT comment FROM tickets"'

# MySQL and MariaDB. The guard shipped Postgres-only for its whole life, and every case above
# passed the whole time - because not one of them was MySQL. That is what a case list proves when
# it only covers the shape somebody already had in mind, and it is why an adopting repo running
# MySQL had a guard that never once refused anything.
echo "== remote-database write guard: MySQL and MariaDB"
check "${DB}" DENY  'mysql -h prod-db.example.com -u root -e "DROP TABLE users"'
check "${DB}" DENY  "mysql mysql://admin:pw@prod-db.example.com:3306/db -e 'UPDATE users SET admin = 1'"
check "${DB}" DENY  "mariadb -h prod-db.example.com -e 'ALTER TABLE t ADD COLUMN c INT'"
check "${DB}" DENY  "mysql -h prod-db.example.com -D app < migration.sql"
check "${DB}" DENY  'MYSQL_HOST=prod-db.example.com mysql -e "DROP TABLE users"'
check "${DB}" allow "mysql -h 127.0.0.1 -u root -e 'DROP TABLE t'"
check "${DB}" allow "mysql -h localhost -u root -e 'TRUNCATE t'"
check "${DB}" allow "mysql -h prod-db.example.com -e 'SELECT count(*) FROM users'"
# A dump is a read, and reads are allowed - the same reason pg_dump is not in the client list.
check "${DB}" allow "mysqldump -h prod-db.example.com app > dump.sql"
check "${DB}" allow "pg_dump -h prod-db.example.com -t users > users.sql"
check "${DB}" allow "pnpm test:unit"

# Four holes an adopter found in 2026-08-19 by probing the guards it had just been handed, rather
# than by reading them. Each is asserted in both directions on purpose: a fix that only tightens
# turns a bypass into a false positive, and a guard that refuses ordinary work gets switched off,
# which is the same failure one direction over.
echo "== remote-database write guard: the statement is never in the command line"
# The file arrives through a pipe or attached to the flag, so no write verb appears anywhere.
check "${DB}" DENY  "cat migration.sql | psql -h prod-db.example.com"
check "${DB}" DENY  "psql -h prod-db.example.com -fmigration.sql app"
# A semicolon inside the quoted statement used to cut the client away from its own host.
check "${DB}" DENY  'psql -c "UPDATE t SET x = 1; SELECT 1" -h prod-db.example.com'
check "${DB}" DENY  'mysql -e "DROP TABLE users; SELECT 1" -h prod-db.example.com'
check "${DB}" allow 'psql -h localhost -c "UPDATE t SET x = 1; SELECT 1"'
check "${DB}" allow "cat migration.sql | psql -h localhost"
# Reading the guard's own documentation is not running what it documents.
check "${DB}" allow "grep -rn 'psql -h prod-db.example.com' docs/"

echo "== remote-database write guard: restoring a dump is a write"
# The restore clients carry every statement inside the archive, so no verb, no `-f` and no
# `.sql` name ever reaches the command line for the write scan to find. Found by an adopting
# repository whose own guard already covered both.
check "${DB}" DENY  "pg_restore -d postgresql://admin:pw@prod-db.example.com/app dump.tar"
check "${DB}" DENY  "pg_restore -h prod-db.example.com -d app dump.tar"
check "${DB}" DENY  "mysqlimport -h prod-db.example.com app /tmp/users.txt"
# Restoring locally and reading an archive's table of contents are not remote writes.
check "${DB}" allow "pg_restore -h localhost -d app dump.tar"
check "${DB}" allow "pg_restore --list dump.tar"

# A migration or seed runner names no client and no statement, so every case above is blind to
# it, and it applies a whole migration to whatever host its environment resolves. The guard
# resolves that host the way the runner does - the command, an earlier export, the process
# environment, the env files - so the suite has to own every one of those places: the process
# variables are cleared here and set per case, and the env files are fixtures selected per case.
# Found by an adopting monorepo whose own guard already covered its runner.
echo "== remote-database write guard: migration and seed runners"
for v in DB_HOST DATABASE_HOST POSTGRES_HOST PGHOST PGHOSTADDR MYSQL_HOST DATABASE_URL DB_URL DB_SSL_TUNNEL PGSSLTUNNEL; do
  unset "${v}"
done
ENVDIR="$(mktemp -d 2>/dev/null || printf '')"
if [ -z "${ENVDIR}" ] || [ ! -d "${ENVDIR}" ]; then
  printf '  FAIL could not create a temp dir, so the runner cases never ran\n'
  FAILURES=$((FAILURES + 1))
else
  printf 'DB_HOST=localhost\nDB_PORT=5432\n' > "${ENVDIR}/local.env"
  printf 'DB_HOST=localhost\nDB_HOST=prod-db.example.com # the last assignment wins\n' > "${ENVDIR}/remote.env"
  printf 'export DB_HOST="prod-db.example.com"\r\n' > "${ENVDIR}/export-crlf.env"
  printf 'DATABASE_URL=postgres://app:pw@prod-db.example.com:5432/app\n' > "${ENVDIR}/url.env"
  printf 'DATABASE_URL=postgresql://app:pw@localhost:5432/app\n' > "${ENVDIR}/url-local.env"
  printf 'DB_HOST=localhost\nDB_SSL_TUNNEL=true\n' > "${ENVDIR}/tunnel.env"
  printf '# DB_HOST=prod-db.example.com\n' > "${ENVDIR}/commented.env"

  # runner <env files under ENVDIR, or -> <NAME=value for the process environment, or -> <DENY|allow> <command>
  # The env files default to one that does not exist, so a case that names none is judged on
  # the command and the process environment alone. No subshell: FAILURES has to survive.
  runner() {
    local files="" f got label
    for f in $1; do
      [ "${f}" = - ] || files="${files}${files:+ }${ENVDIR}/${f}"
    done
    export REMOTE_DB_ENV_FILES="${files:-${ENVDIR}/missing.env}"
    [ "$2" = - ] || export "$2"
    got="$(score "${DB}" "$4")"
    [ "$2" = - ] || unset "${2%%=*}"
    unset REMOTE_DB_ENV_FILES
    label="$4"
    [ "$2" = - ] || label="${label}  [env: $2]"
    [ "$1" = - ] || label="${label}  [env file: $1]"
    assert "${label}" "$3" "${got}"
  }

  # The host named on the command, across the runners a repo is likely to have.
  runner - - DENY  'DB_HOST=prod-db.example.com pnpm migrate'
  runner - - DENY  'DB_HOST=prod-db.example.com pnpm --filter @app/database-schema migrate'
  runner - - DENY  'DB_HOST=prod-db.example.com pnpm seed'
  runner - - DENY  'DB_HOST=prod-db.example.com npm run db:migrate'
  runner - - DENY  'DB_HOST=prod-db.example.com node scripts/migrate/run.mjs'
  runner - - DENY  'DATABASE_URL=postgres://app:pw@prod-db.example.com:5432/app npx prisma migrate deploy'
  runner - - DENY  'DATABASE_URL=postgres://app:pw@prod-db.example.com/app prisma db push'
  runner - - DENY  'DB_HOST=prod-db.example.com bundle exec rails db:migrate'
  runner - - DENY  'DB_HOST=prod-db.example.com python manage.py migrate'
  runner - - DENY  'DB_HOST=prod-db.example.com alembic upgrade head'
  runner - - DENY  'DB_HOST=prod-db.example.com flyway migrate'
  runner - - DENY  'DATABASE_URL=postgres://prod-db.example.com/app goose up'
  runner - - DENY  'DATABASE_URL=postgres://prod-db.example.com/app sqlx migrate run'
  runner - - DENY  'DATABASE_URL=postgres://prod-db.example.com/app diesel migration run'
  runner - - DENY  'DATABASE_URL=postgres://prod-db.example.com/app node-pg-migrate up'
  runner - - DENY  'DATABASE_URL=postgres://prod-db.example.com/app migrate -path db up'
  runner - - allow 'DATABASE_URL=postgres://localhost/app goose up'
  runner - - DENY  'DB_HOST=prod-db.example.com dotnet ef database update'
  runner - - DENY  'DB_HOST=prod-db.example.com mix ecto.migrate'
  runner - - DENY  'DB_HOST=prod-db.example.com docker compose exec app pnpm migrate'
  runner - - allow 'DB_HOST=localhost pnpm migrate'
  runner - - allow 'DB_HOST=127.0.0.1 pnpm seed'
  runner - - allow 'DATABASE_URL=postgresql://app:pw@localhost:5432/app npx prisma migrate deploy'
  runner - - allow 'DATABASE_URL=sqlite:./dev.db pnpm migrate'
  runner - - allow 'DB_HOST=localhost bundle exec rails db:migrate'
  runner - - allow 'DB_HOST=localhost python manage.py migrate'
  # Reading a remote database is allowed, and the runners' read-only modes read - unless
  # `--reset` rides along.
  runner - - allow 'DB_HOST=prod-db.example.com pnpm migrate:status'
  runner - - allow 'DB_HOST=prod-db.example.com python manage.py migrate --plan'
  runner - - allow 'DB_HOST=prod-db.example.com tsx migrate/index.ts --status'
  runner - - allow 'DB_HOST=prod-db.example.com pnpm tsx migrate/index.ts --dry-run'
  runner - - allow 'DB_HOST=prod-db.example.com npx prisma migrate status'
  runner - - allow 'DB_HOST=prod-db.example.com bundle exec rails db:migrate:status'
  runner - - allow 'DB_HOST=prod-db.example.com flyway info'
  runner - - DENY  'DB_HOST=prod-db.example.com pnpm migrate:status --reset'
  # A flag after a package-manager script lands at the end of whatever the script expands to.
  runner - - DENY  'DB_HOST=prod-db.example.com pnpm migrate --dry-run'
  runner - - DENY  'DB_HOST=prod-db.example.com pnpm seed-with-reset --status'
  runner - - DENY  'DB_HOST=prod-db.example.com npm run db:seed --verify'
  runner - - DENY  'DB_HOST=prod-db.example.com yarn migrate --status'
  # A lone `&` separates: the read-only half vouches for nothing.
  runner - DB_HOST=prod-db.example.com DENY  'pnpm migrate:status & pnpm migrate'
  runner remote.env - DENY  'pnpm migrate:status&pnpm seed'
  runner remote.env - allow 'pnpm migrate:status 2>&1 | tail -20'
  runner remote.env - allow 'pnpm migrate:status &> status.log'
  # Words that look like the verb and are not, and reading about the runner rather than running it.
  runner - - allow 'pnpm update'
  runner - - allow 'npm run build'
  runner - - allow 'pnpm --filter web-app dev'
  runner - - allow "grep -rn 'pnpm migrate' docs/"
  runner - - allow 'git log --oneline -- database/migrate/'
  # A host carried from an earlier segment: an export carries what it names; a bare assignment
  # carries only a remote host, because nothing says a later command will read it - so a bare
  # local one after an exported remote one does not clear it. The maintainer's call, made on
  # the safe side. An assignment on the runner's own segment beats anything carried.
  runner - - DENY  'export DB_HOST=prod-db.example.com; pnpm migrate'
  runner - - DENY  $'DB_HOST=prod-db.example.com\npnpm migrate'
  runner - - DENY  'export DATABASE_URL=postgres://app:pw@prod-db.example.com/app && npx prisma migrate deploy'
  runner - - allow 'export DB_HOST=localhost; pnpm migrate'
  runner - - allow 'export DB_HOST=prod-db.example.com; DB_HOST=localhost pnpm migrate'
  runner - - allow 'DB_HOST=prod-db.example.com pnpm migrate:status; DB_HOST=localhost pnpm migrate'
  runner - - DENY  'export DB_HOST=prod-db.example.com; DB_HOST=localhost; pnpm migrate'
  # The process environment, which the Bash tool inherits. The command beats it.
  runner - DB_HOST=prod-db.example.com DENY  'pnpm migrate'
  runner - DB_HOST=localhost allow 'pnpm migrate'
  runner - DATABASE_URL=postgres://app:pw@prod-db.example.com/app DENY  'npx prisma migrate deploy'
  runner - PGHOST=prod-db.example.com DENY  'python manage.py migrate'
  runner - DB_SSL_TUNNEL=true DENY  'pnpm migrate'
  runner - DB_HOST=localhost DENY  'DB_HOST=prod-db.example.com pnpm migrate'
  runner - DB_HOST=prod-db.example.com allow 'DB_HOST=localhost pnpm migrate'
  # The env files the runner reads: the last assignment wins, `export`, quotes, a trailing
  # comment and CRLF are all stripped, a commented-out host is no host, every listed file that
  # names a host is judged, and a tunnel ends at a remote database whatever host it names.
  runner local.env - allow 'pnpm migrate'
  runner remote.env - DENY  'pnpm migrate'
  runner export-crlf.env - DENY  'pnpm migrate'
  runner url.env - DENY  'npx prisma migrate deploy'
  runner url-local.env - allow 'npx prisma migrate deploy'
  runner tunnel.env - DENY  'pnpm migrate'
  runner commented.env - DENY  'pnpm migrate'
  runner 'local.env remote.env' - DENY  'pnpm migrate'
  runner remote.env - allow 'DB_HOST=localhost pnpm migrate'
  runner remote.env - allow 'pnpm migrate:status'
  runner remote.env DB_HOST=localhost allow 'pnpm migrate'
  runner local.env DB_HOST=prod-db.example.com DENY  'pnpm migrate'
  runner local.env - DENY  'DB_SSL_TUNNEL=true pnpm migrate'
  # No host anywhere is a denial, not a pass: the runner is reading a place the guard cannot see.
  runner - - DENY  'pnpm migrate'
  runner - - DENY  'yarn seed'
  runner - - DENY  'docker compose exec app pnpm migrate'
  runner - - allow 'pnpm migrate:status'

# A client or inline code handed a variable: the repo's env files and the environment say where
# it points. Local is local work; remote, mixed or unset stays denied.
echo "== remote-database write guard: a variable resolved through the env files"
runner url-local.env - allow 'psql "$DATABASE_URL" -c "DELETE FROM users"'
runner url-local.env - allow 'psql "$DATABASE_URL" -f migration.sql'
runner url-local.env - allow 'psql "$DATABASE_URL" < dump.sql'
runner url.env - DENY  'psql "$DATABASE_URL" -c "DELETE FROM users"'
runner "url-local.env url.env" - DENY  'psql "$DATABASE_URL" -c "DELETE FROM users"'
runner - - DENY  'psql "$DATABASE_URL" -c "DELETE FROM users"'
runner url-local.env - DENY  'psql "$OTHER_URL" -c "DELETE FROM users"'
runner - DATABASE_URL=postgres://u:p@localhost/app allow 'psql "$DATABASE_URL" -c "DELETE FROM users"'
runner - DATABASE_URL=postgres://u:p@prod.example.com/app DENY  'psql "$DATABASE_URL" -c "DELETE FROM users"'
runner url-local.env - allow "node -e \"const {Client}=require('pg'); const c=new Client(process.env.DATABASE_URL); c.query('DELETE FROM users')\""
runner url.env - DENY  "node -e \"const {Client}=require('pg'); const c=new Client(process.env.DATABASE_URL); c.query('DELETE FROM users')\""
runner url-local.env - allow $'python3 - <<EOF\nimport psycopg2, os\npsycopg2.connect(os.environ[\'DATABASE_URL\']).cursor().execute(\'DROP TABLE x\')\nEOF'

  rm -f "${ENVDIR}"/*.env
  rmdir "${ENVDIR}"
fi

PUSH=no-force-push.sh
# A connection string in a variable, a service file entry, and the clients and inline code whose
# writes are not SQL. What cannot be resolved here is treated as remote; a local target passes.
echo "== remote-database write guard: unresolved targets and other clients"
check "${DB}" DENY  'psql $DATABASE_URL -c "DELETE FROM users"'
check "${DB}" DENY  "psql \"\$DATABASE_URL\" -c 'DROP TABLE x'"
check "${DB}" DENY  'psql "$PROD_URL" -c "UPDATE users SET admin=true"'
check "${DB}" DENY  'psql -d "$DATABASE_URL" -f migration.sql'
check "${DB}" DENY  'psql -tAc "DELETE FROM users" "${DATABASE_URL}"'
check "${DB}" allow 'psql "$DATABASE_URL" -c "SELECT 1"'
check "${DB}" allow 'export DATABASE_URL=postgres://u:p@localhost/app; psql "$DATABASE_URL" -c "DELETE FROM users"'
check "${DB}" DENY  'export DATABASE_URL=postgres://u:p@prod.example.com/app; psql "$DATABASE_URL" -c "DELETE FROM users"'
check "${DB}" allow 'psql -h localhost -U "$PGUSER" -c "DELETE FROM users"'
check "${DB}" allow 'docker exec db psql -U postgres -d "$POSTGRES_DB" -c "DROP TABLE t"'
check "${DB}" DENY  'source .env; psql "$DATABASE_URL" -c "DROP TABLE t"'
check "${DB}" DENY  'psql service=prod -c "DELETE FROM users"'
check "${DB}" DENY  'psql "service=prod" -c "DELETE FROM users"'
check "${DB}" DENY  'PGSERVICE=prod psql -c "DELETE FROM users"'
check "${DB}" DENY  'export PGSERVICE=prod; psql -c "DELETE FROM users"'
check "${DB}" allow 'psql service=prod -c "SELECT 1"'
check "${DB}" DENY  'mongosh "mongodb+srv://u:p@prod.example.com/app" --eval "db.users.drop()"'
check "${DB}" DENY  'mongosh "mongodb+srv://u:p@prod.example.com/app" --eval "db.users.deleteMany({})"'
check "${DB}" DENY  'mongosh "$MONGO_URL" --eval "db.users.deleteMany({})"'
check "${DB}" DENY  'mongosh prod.example.com/app --eval "db.users.drop()"'
check "${DB}" allow 'mongosh "mongodb://localhost:27017/app" --eval "db.users.drop()"'
check "${DB}" allow 'mongosh app --eval "db.users.drop()"'
check "${DB}" allow 'mongosh "mongodb+srv://u:p@prod.example.com/app" --eval "db.users.countDocuments()"'
check "${DB}" DENY  'redis-cli -h cache.prod FLUSHALL'
check "${DB}" DENY  'redis-cli -u "$REDIS_URL" DEL k'
check "${DB}" DENY  'redis-cli -u redis://cache.prod:6379 SET a b'
check "${DB}" DENY  'echo FLUSHALL | redis-cli -h cache.prod'
check "${DB}" allow 'redis-cli -h cache.prod GET k'
check "${DB}" allow 'redis-cli -h cache.prod INFO'
check "${DB}" allow 'redis-cli FLUSHALL'
check "${DB}" allow 'redis-cli -h 127.0.0.1 -n 2 FLUSHDB'
check "${DB}" DENY  "node -e \"const {Client}=require('pg'); const c=new Client(process.env.DATABASE_URL); c.query('DELETE FROM users')\""
check "${DB}" DENY  "node -e \"const {Client}=require('pg'); const c=new Client({host:'prod.example.com'}); c.query('DELETE FROM users')\""
check "${DB}" allow "node -e \"const {Client}=require('pg'); const c=new Client({host:'localhost'}); c.query('DELETE FROM users')\""
check "${DB}" allow "node -e \"const m=new Map(); m.delete('a')\""
check "${DB}" DENY  "python3 -c \"import psycopg2; psycopg2.connect('host=prod.example.com').cursor().execute('DROP TABLE x')\""
check "${DB}" DENY  $'python3 - <<EOF\nimport psycopg2, os\npsycopg2.connect(os.environ[\'DATABASE_URL\']).cursor().execute(\'DROP TABLE x\')\nEOF'
check "${DB}" DENY  'fly postgres connect -a prod-db -c "DROP TABLE users"'
check "${DB}" allow 'git commit -m "docs: never run psql -h prod.example.com -c DROP TABLE"'
check "${DB}" DENY  'psql "postgres://$U:$P@prod.example.com/app" -c "DELETE FROM x"'
check "${DB}" DENY  'psql "postgres://u:p@$HOST/app" -c "DELETE FROM x"'
check "${DB}" DENY  'psql -h "$HOST" -c "DELETE FROM x"'
check "${DB}" DENY  'psql -h $DB_HOST -d app -c "DELETE FROM x"'
check "${DB}" allow 'psql -h "$HOST" -c "SELECT 1"'
check "${DB}" DENY  'psql "$(cat url.txt)" -c "DELETE FROM x"'
check "${DB}" DENY  'psql $(fly secrets get URL) -c "DELETE FROM x"'
check "${DB}" DENY  'cat dump.sql | psql "$DATABASE_URL"'
check "${DB}" DENY  'psql "$DATABASE_URL" < dump.sql'
check "${DB}" DENY  $'psql "$DATABASE_URL" <<EOF\nDELETE FROM users;\nEOF'
check "${DB}" allow $'psql -U postgres app <<EOF\nDELETE FROM users;\nEOF'
check "${DB}" allow 'psql -h localhost app < dump.sql'
check "${DB}" allow 'psql "postgres://localhost/app" -c "DELETE FROM x"'
check "${DB}" allow 'docker exec -i db psql -U u -d app -c "INSERT INTO x VALUES (1)"'
check "${DB}" allow 'psql -U "$PGUSER" -d app -c "DELETE FROM x"'
check "${DB}" allow 'psql -v id="$ID" -d app -c "DELETE FROM x WHERE id=:id"'
check "${DB}" allow 'createdb foo; psql foo -c "CREATE TABLE x()"'
check "${DB}" DENY  'pg_restore -d "$DATABASE_URL" dump.tar'
check "${DB}" allow 'pg_restore -d app dump.tar'
check "${DB}" DENY  'mysql -h "$H" -e "DROP TABLE x"'
check "${DB}" allow 'mysql -uroot app -e "DROP TABLE x"'
check "${DB}" DENY  'mysqlsh "$MYSQL_URL" --sql -e "DROP TABLE x"'
check "${DB}" DENY  'mongorestore --uri "$MONGO_URL" dump/'
check "${DB}" DENY  'mongorestore --uri mongodb+srv://u:p@prod.example.com dump/'
check "${DB}" allow 'mongorestore dump/'
check "${DB}" DENY  'mongosh --host prod.example.com --eval "db.x.insertOne({})"'
check "${DB}" allow 'mongosh --host localhost --eval "db.x.insertOne({})"'
check "${DB}" DENY  'valkey-cli -h cache.prod SET a b'
check "${DB}" DENY  "bash -c 'psql \"\$DATABASE_URL\" -c \"DROP TABLE x\"'"
check "${DB}" DENY  "ssh prod \"psql -h db.prod.example.com -c 'DROP TABLE x'\""
check "${DB}" allow 'psql "$DATABASE_URL" -c "SELECT count(*) FROM updates"'
check "${DB}" allow 'grep -rn "mongosh" . | head'
check "${DB}" allow 'redis-cli ping'
check "${DB}" allow 'redis-cli -u redis://localhost:6379 SET a b'
check "${DB}" allow 'node scripts/build.js'
check "${DB}" allow "node -e \"console.log(require('./package.json').version)\""
check "${DB}" allow "python3 -c \"import json; json.dump({}, open('x','w'))\""
check "${DB}" allow $'git commit -m "$(cat <<\'EOF\'\ndocs: ban it\n\nDon\'t run git push --force; use gh secret set elsewhere.\npsql -h prod.example.com -c "DROP TABLE x"\nEOF\n)"'
check "${DB}" allow "gh issue create --title \"x\" --body \"gh secret set is blocked; psql -h prod.example.com -c 'DROP TABLE x'\""

echo "== remote-database write guard: migration CLIs judged by their own flags"
runner - - DENY  'DATABASE_URL=postgres://u:p@prod.example.com/app npx drizzle-kit push'
runner - - allow 'DATABASE_URL=postgres://u:p@localhost/app npx drizzle-kit push'
runner - - allow 'npx drizzle-kit generate'
runner - - DENY  'supabase db push --db-url postgres://u:p@prod.example.com/app'
runner - - DENY  'supabase db push'
runner - - allow 'supabase db push --local'
runner - - allow 'supabase db reset'
runner - - DENY  'supabase db reset --linked'
runner - - DENY  'flyway -url=jdbc:postgresql://prod.example.com/app migrate'
runner - - allow 'flyway -url=jdbc:postgresql://localhost/app migrate'
runner - - DENY  'atlas schema apply -u postgres://u:p@prod.example.com/app --to file://schema.hcl'
runner - - allow 'atlas schema apply -u postgres://u:p@localhost/app --to file://schema.hcl'
runner - - DENY  'atlas migrate apply --url "$DATABASE_URL"'
runner - - DENY  'dbmate -u postgres://u:p@prod.example.com/app up'
runner - - DENY  'dbmate --url "$DATABASE_URL" up'
runner - - allow 'dbmate -u postgres://u:p@localhost/app up'
runner - - allow 'dbmate -u postgres://u:p@prod.example.com/app status'
runner - - DENY  'DATABASE_URL=postgres://u:p@prod.example.com/app node scripts/seed.js'
runner - - allow 'npx eslint scripts/seed.js'
runner - - DENY  'DATABASE_URL=postgres://u:p@prod.example.com/app npx prisma migrate deploy'
runner - - allow 'DATABASE_URL=postgres://u:p@localhost/app npx prisma migrate dev'
runner - - DENY  'env DATABASE_URL=postgres://u:p@prod.example.com/app dbmate up'


echo "== force-push guard: malformed payload fails closed"
assert "force-push guard denies a payload that does not parse as JSON" \
  DENY "$(score_raw "${PUSH}" 'not json at all')"
echo "== force-push guard"
check "${PUSH}" DENY  "git push --force origin main"
check "${PUSH}" DENY  "git push --force-with-lease origin feature"
check "${PUSH}" DENY  "git push -f"
check "${PUSH}" DENY  "git -C /some/dir push --force-if-includes origin x"
check "${PUSH}" DENY  "git push origin +main"
# git accepts any unambiguous abbreviation of a long option, so these push for real.
check "${PUSH}" DENY  "git push --force-with-l origin main"
check "${PUSH}" DENY  "git push --force-if-inc origin main"
# Apostrophes elsewhere must not swallow the flag.
check "${PUSH}" DENY  "git commit -m \"it's fine\" ; git push --force origin main # don't tell"
# Deleting a remote branch destroys published history without any force flag.
check "${PUSH}" DENY  "git push --delete origin somebranch"
check "${PUSH}" DENY  "git push -d origin somebranch"
check "${PUSH}" DENY  "git push origin :somebranch"
check "${PUSH}" allow "git push origin feature"
check "${PUSH}" allow "git push -u origin feature"
check "${PUSH}" allow "git push --dry-run origin feature"
check "${PUSH}" allow "git push origin main:main"
check "${PUSH}" allow "git -C /some/dir push origin feature"
# The force flag inside a cluster, wherever it sits in it. -qf was denied and -fq was not.
check "${PUSH}" DENY  "git push -qf origin main"
check "${PUSH}" DENY  "git push -fq origin main"
check "${PUSH}" DENY  "git push -dq origin somebranch"
# A cluster without f or d is an ordinary push and stays one.
check "${PUSH}" allow "git push -qu origin feature"
check "${PUSH}" allow "git commit -m 'do not force push'"
check "${PUSH}" allow "git commit --amend --no-edit && git push origin feature"

SEC=no-ci-secret-writes.sh
# The guard judges the words the shell would run, so quoting neither hides a push nor makes a
# message that mentions one into a push.
echo "== force-push guard: words, not text"
check "${PUSH}" DENY  'git push --mirror'
check "${PUSH}" DENY  'git push --prune origin "refs/heads/*:refs/heads/*"'
check "${PUSH}" DENY  'git -c remote.origin.push=+refs/heads/main:refs/heads/main push'
check "${PUSH}" DENY  'git -c "remote.origin.push=+refs/heads/main" push'
check "${PUSH}" DENY  'git -c remote.origin.mirror=true push'
check "${PUSH}" DENY  'git push origin "+main"'
check "${PUSH}" DENY  "git push origin '+main:main'"
check "${PUSH}" DENY  'git push origin +@:main'
check "${PUSH}" DENY  'git push origin ":main"'
check "${PUSH}" DENY  'git --work-tree . push --force'
check "${PUSH}" DENY  'git -C "my dir" push --force'
check "${PUSH}" DENY  'git "push" --force'
check "${PUSH}" DENY  'git push "--force"'
check "${PUSH}" DENY  'git pu\sh --force'
check "${PUSH}" DENY  '"git" push -f'
check "${PUSH}" DENY  'sh -c "git push -f"'
check "${PUSH}" DENY  'F=--force; git push $F'
check "${PUSH}" DENY  'git push $(echo --force) origin main'
check "${PUSH}" DENY  'git push --forc origin main'
check "${PUSH}" DENY  'git send-pack --force origin main'
check "${PUSH}" DENY  "git -c alias.p='push --force' p"
check "${PUSH}" DENY  "git config alias.p '!git push --force'"
check "${PUSH}" DENY  $'bash <<EOF\ngit push --force\nEOF'
check "${PUSH}" DENY  'echo "git push --force" | bash'
check "${PUSH}" DENY  $'cat <<EOF | sh\ngit push --force\nEOF'
check "${PUSH}" DENY  'if true; then git push --force; fi'
check "${PUSH}" DENY  '(git push --force)'
check "${PUSH}" DENY  '{ git push --force; }'
check "${PUSH}" DENY  'true & git push --force'
check "${PUSH}" DENY  'find . -maxdepth 0 -exec git push --force \;'
check "${PUSH}" DENY  'git rebase -x "git push --force" main'
check "${PUSH}" DENY  "python3 -c \"import subprocess; subprocess.run(['git','push','--force'])\""
check "${PUSH}" DENY  'x=$(git push --force)'
check "${PUSH}" DENY  'echo "$(git push --force)"'
check "${PUSH}" DENY  "echo \"it's\" \"\`git push --force\`\""
check "${PUSH}" DENY  $'cat <<EOF\n$(git push --force)\nEOF'
check "${PUSH}" DENY  '/usr/bin/git push --force'
check "${PUSH}" DENY  'xargs git push --force'
check "${PUSH}" DENY  'echo --force | xargs git push origin main'
check "${PUSH}" DENY  'echo push --force | xargs git'
check "${PUSH}" DENY  'echo --force | parallel git push'
check "${PUSH}" allow 'git ls-files | xargs git add'
check "${PUSH}" allow 'echo main | xargs git log'
check "${PUSH}" DENY  'timeout 60 git push --force'
check "${PUSH}" allow 'git push origin HEAD:$(git branch --show-current | cut -d / -f 2)'
check "${PUSH}" allow 'git push origin "refs/heads/x:refs/heads/x"'
check "${PUSH}" allow 'git push -o ci.skip origin main'
check "${PUSH}" allow 'git push origin :'
check "${PUSH}" allow 'git push --follow-tags --progress origin main'
check "${PUSH}" allow 'git stash push -u -m "a"'
check "${PUSH}" allow 'git commit -m "docs: explain why git push --force is banned"'
check "${PUSH}" allow "git commit -m \"it's banned: git push --force; git push -f\""
check "${PUSH}" allow $'git commit -m "$(cat <<\'EOF\'\ndocs: ban it\n\nDon\'t run git push --force; use gh secret set elsewhere.\npsql -h prod.example.com -c "DROP TABLE x"\nEOF\n)"'
check "${PUSH}" allow $'git commit -F - <<\'EOF\'\ngit push --force isn\'t allowed\nEOF'
check "${PUSH}" allow 'grep -rn "git push --force" docs/'
check "${PUSH}" allow 'if grep -q "git push --force" docs/x; then echo yes; fi'
check "${PUSH}" allow $'cat > notes.md <<\'EOF\'\ngit push --force\nEOF'
check "${PUSH}" allow 'echo ok # git push --force'
check "${PUSH}" allow "gh pr create --title \"ban git push --force\" --body \"don't: git push origin +main\""
check "${PUSH}" allow "gh issue create --title \"x\" --body \"gh secret set is blocked; psql -h prod.example.com -c 'DROP TABLE x'\""
check "${PUSH}" allow 'npm run build && git push origin feature'
check "${PUSH}" allow 'git push -u origin feature/delete-things'
check "${PUSH}" allow 'git push origin feature:feature'
check "${PUSH}" allow 'git push --set-upstream origin fix/force'
check "${PUSH}" allow 'git push origin --tags'
check "${PUSH}" allow 'git push --no-verify'
check "${PUSH}" allow 'git log --grep "git push --force"'
check "${PUSH}" allow 'git log -S"push --force" -- docs'
check "${PUSH}" allow 'git push -n origin main'
check "${PUSH}" allow 'git push --porcelain origin v1.0.0'
check "${PUSH}" DENY  'git push -uf origin x'
check "${PUSH}" DENY  'git push -fu origin x'
check "${PUSH}" DENY  'git push -d origin x'
check "${PUSH}" DENY  'git push origin --delete x'
check "${PUSH}" DENY  'git --git-dir=.git push --force'
check "${PUSH}" DENY  'git --no-pager push --force'
check "${PUSH}" DENY  'GIT_DIR=.git git push --force'
check "${PUSH}" DENY  'env -i git push --force'
check "${PUSH}" DENY  'sudo -u me git push --force'
check "${PUSH}" DENY  'nohup git push --force'
check "${PUSH}" DENY  'eval "git push --force"'
check "${PUSH}" DENY  'eval git push --force'
check "${PUSH}" DENY  'env -S "git push --force"'
check "${PUSH}" DENY  "git submodule foreach 'git push --force'"
check "${PUSH}" DENY  'a=push; git $a --force'
check "${PUSH}" DENY  "git \$'push' --force"
check "${PUSH}" DENY  $'git push \\\n  --force'
check "${PUSH}" DENY  'watch "git push --force"'
check "${PUSH}" DENY  'git push origin "+refs/heads/*:refs/heads/*"'
check "${PUSH}" DENY  "git push \"\$(printf '%s' +main)\""
check "${PUSH}" DENY  "git push origin \"\$(printf ':%s' main)\""
check "${PUSH}" DENY  "perl -e 'system(\"git push --force\")'"
check "${PUSH}" DENY  "node -e \"require('child_process').execSync('git push --force')\""
check "${PUSH}" allow $'python3 - <<\'EOF\'\nprint("no force here")\nEOF'
check "${PUSH}" allow 'for b in a b; do git push origin $b; done'
check "${PUSH}" allow 'case x in x) git push origin main;; esac'
check "${PUSH}" allow 'git tag -a v1 -m "x" && git push origin v1'
check "${PUSH}" allow 'git config --global push.default current'
check "${PUSH}" allow "sed -i '' 's/git push --force/x/' docs/a.md"
check "${PUSH}" allow 'node tools/gates.mjs --base main'

echo "== CI secrets guard: malformed payload fails closed"
assert "CI secrets guard denies a payload that does not parse as JSON" \
  DENY "$(score_raw "${SEC}" '{"tool_input":')"
echo "== CI secrets guard"
check "${SEC}" DENY  "gh secret set MY_TOKEN --body abc"
check "${SEC}" DENY  "gh variable delete FOO"
check "${SEC}" DENY  "gh pr list && gh secret set TOKEN --body x"
check "${SEC}" allow "gh pr create --title x"
check "${SEC}" allow "gh run list"
# Searching for the phrase is not running it. Denying this is how a repository ends up unable to
# document its own guard, or writing the documentation through a file tool to get around it.
check "${SEC}" allow "grep -rn 'gh secret set' docs/"
check "${SEC}" allow "rg 'gh variable delete' --glob '*.md'"
# But a search tool that runs the command in a substitution really does run it.
check "${SEC}" DENY  "echo \$(gh secret set TOKEN --body x)"
# The REST route sets the same secret without the `gh secret` verb. Nothing asserted this branch
# before, so its pattern could rot unnoticed - and it had: `\+` in a basic regex is a GNU and BSD
# extension, not POSIX, and only a case here proves the match on the grep that is running.
check "${SEC}" DENY  "gh api -X PUT repos/o/r/actions/secrets/NAME --input -"
check "${SEC}" DENY  "gh api --method PATCH repos/o/r/actions/variables/NAME -f value=x"
check "${SEC}" allow "gh api repos/o/r/actions/secrets"
check "${SEC}" allow "grep -rn 'gh api' docs/"

echo "== CI secrets guard: words, not text"
check "${SEC}" DENY  'gh -R o/r secret set X --body y'
check "${SEC}" DENY  'gh --repo o/r secret set X'
check "${SEC}" DENY  'gh --repo=o/r secret delete X'
check "${SEC}" DENY  'gh secret -R o/r set X'
check "${SEC}" DENY  'gh "secret" set X'
check "${SEC}" DENY  'gh secret "set" X'
check "${SEC}" DENY  'find . -maxdepth 0 -exec gh secret set X --body y \;'
check "${SEC}" DENY  "awk 'BEGIN{system(\"gh secret set X --body y\")}'"
check "${SEC}" DENY  'gh api "repos/o/r/actions/sec""rets/X" -X PUT'
check "${SEC}" DENY  'P=secrets; gh api -X PUT repos/o/r/actions/$P/X'
check "${SEC}" DENY  'gh api repos/o/r/actions/secrets/X -XPUT'
check "${SEC}" DENY  "curl -X PUT -H \"Authorization: x\" https://api.github.com/repos/o/r/actions/secrets/X -d '{}'"
check "${SEC}" DENY  'curl -sXDELETE https://api.github.com/repos/o/r/actions/variables/X'
check "${SEC}" DENY  'curl -d @b.json "$GITHUB_API_URL/repos/o/r/actions/variables"'
check "${SEC}" DENY  'bash -c "gh secret set X"'
check "${SEC}" allow 'curl -s https://api.github.com/repos/o/r/actions/secrets'
check "${SEC}" allow "curl -X POST https://api.github.com/repos/o/r/issues -d '{\"title\":\"secrets\"}'"
check "${SEC}" allow 'gh -R o/r secret list'
check "${SEC}" allow 'gh pr create --title "docs: how gh secret set works"'
check "${SEC}" allow 'git commit -m "note: gh secret set is blocked"'
check "${SEC}" allow 'gh api -X POST repos/o/r/issues -f title="rotate secrets"'
check "${SEC}" allow "gh api repos/o/r/actions/secrets --jq '.secrets[].name'"
check "${SEC}" allow 'gh api -X GET repos/o/r/actions/secrets -f per_page=100'
check "${SEC}" allow 'gh pr merge 12 --rebase'
check "${SEC}" allow 'gh pr comment 3 --body "run gh secret set yourself"'
check "${SEC}" allow 'gh secret list -R o/r'
check "${SEC}" allow 'gh variable get X'
check "${SEC}" DENY  'GH_TOKEN=x gh secret set X'
check "${SEC}" DENY  'gh variable set X --body y'
check "${SEC}" DENY  'gh api --method=DELETE repos/o/r/actions/secrets/X'
check "${SEC}" DENY  'gh api /orgs/o/actions/secrets/X -X PUT'
check "${SEC}" DENY  'gh api repos/o/r/environments/prod/secrets/X -X PUT --input x'
check "${SEC}" DENY  'gh api repos/o/r/actions/variables -f name=X -f value=y'
check "${SEC}" DENY  'xargs gh secret set X'
check "${SEC}" DENY  'echo set X | xargs gh secret'
check "${SEC}" DENY  'echo secret set X | xargs gh'
check "${SEC}" DENY  'echo -X PUT | xargs gh api repos/o/r/actions/secrets/X'
check "${SEC}" allow 'echo o/r | xargs gh secret list -R'
check "${SEC}" allow 'echo 12 | xargs gh pr view'
check "${SEC}" DENY  'echo X | xargs -I{} gh secret set {}'
check "${SEC}" DENY  'gh secret set X < file'
check "${SEC}" DENY  'wget --method=PUT --body-data=x https://api.github.com/repos/o/r/actions/secrets/X'
check "${SEC}" DENY  'http PUT https://api.github.com/repos/o/r/actions/secrets/X a=b'
check "${SEC}" allow 'curl -X POST https://vault.example.com/v1/secrets/x -d a=b'
check "${SEC}" allow 'curl https://example.com'

# The dispatcher, and the wiring that reaches it. Every guard above fails closed on a missing jq
# or an unreadable lib.sh, and then the outermost link failed open: settings.json named each guard
# through "$CLAUDE_PROJECT_DIR", and with that unset the shell exits 127 with empty stdout, which
# Claude Code treats as a non-blocking error and runs the command anyway.
echo "== dispatcher and hook wiring fail closed"
DISPATCH_PAYLOAD='{"tool_input":{"command":"psql -h prod-db.example.com -c \"DROP TABLE users\""}}'
# Empty is tested before jq is asked anything: `jq -e` on no input at all does not agree with
# itself across versions, and reading "no output" as a verdict is the exact mistake this file
# is being repaired for.
verdict() { # verdict <output>
  if [ -z "$1" ]; then printf 'allow'
  elif printf '%s' "$1" | jq -e '.hookSpecificOutput.permissionDecision == "deny"' >/dev/null 2>&1
  then printf 'DENY'
  else printf 'BROKEN'; fi
}

out="$(printf '%s' "${DISPATCH_PAYLOAD}" | "${HOOKS}/guards.sh" 2>/dev/null)"
assert "dispatcher relays a guard's denial" DENY "$(verdict "${out}")"
out="$(printf '{"tool_input":{"command":"pnpm test:unit"}}' | "${HOOKS}/guards.sh" 2>/dev/null)"
assert "dispatcher passes a clean command" allow "$(verdict "${out}")"
# A malformed payload reaches every guard through the dispatcher's own buffer-and-replay, so the
# fix has to hold there too, not just when a guard script is invoked on its own.
out="$(printf 'not json at all' | "${HOOKS}/guards.sh" 2>/dev/null)"
assert "dispatcher relays a denial for a payload that does not parse as JSON" DENY "$(verdict "${out}")"

SANDBOX="$(mktemp -d 2>/dev/null || printf '')"
if [ -z "${SANDBOX}" ] || [ ! -d "${SANDBOX}" ]; then
  printf '  FAIL could not create a temp dir, so the wiring cases never ran\n'
  FAILURES=$((FAILURES + 1))
else
  # A guard file that is present but broken: stderr, empty stdout, nonzero exit. Before the
  # dispatcher this was indistinguishable from a clean pass.
  mkdir -p "${SANDBOX}/broken"
  cp "${HOOKS}/guards.sh" "${HOOKS}/lib.sh" "${SANDBOX}/broken/"
  cp "${HOOKS}/no-force-push.sh" "${HOOKS}/no-ci-secret-writes.sh" "${SANDBOX}/broken/"
  printf '#!/usr/bin/env bash\nif [ 1 ; then\nfi\n' > "${SANDBOX}/broken/no-remote-db-writes.sh"
  chmod +x "${SANDBOX}/broken"/*.sh
  out="$(printf '%s' "${DISPATCH_PAYLOAD}" | "${SANDBOX}/broken/guards.sh" 2>/dev/null)"
  assert "dispatcher denies when a guard is syntactically broken" DENY "$(verdict "${out}")"

  # A guard file that is simply not there.
  mkdir -p "${SANDBOX}/incomplete"
  cp "${HOOKS}/guards.sh" "${HOOKS}/lib.sh" "${SANDBOX}/incomplete/"
  chmod +x "${SANDBOX}/incomplete"/*.sh
  out="$(printf '%s' "${DISPATCH_PAYLOAD}" | "${SANDBOX}/incomplete/guards.sh" 2>/dev/null)"
  assert "dispatcher denies when a guard is missing" DENY "$(verdict "${out}")"

  # The command string settings.json actually ships, run the three ways it can fail.
  #
  # Its absence is named rather than scored. `.claude/settings.json` is a merge entry, so a repo
  # part-way through adoption has the guards on disk and nothing calling them - and reading that
  # as three broken guards sends whoever is adopting to debug files that are fine.
  if [ ! -f "${ROOT}/.claude/settings.json" ]; then
    printf '  FAIL .claude/settings.json is missing, so nothing wires these guards to Claude Code and the hooks on disk are never called. It is a merge entry: merge the shipped settings.json into yours, then run this again.\n'
    FAILURES=$((FAILURES + 1))
  else
    HOOK_CMD="$(jq -r '.hooks.PreToolUse[0].hooks[0].command' "${ROOT}/.claude/settings.json")"
    mkdir -p "${SANDBOX}/empty"
    out="$(printf '%s' "${DISPATCH_PAYLOAD}" \
      | (cd "${SANDBOX}/empty" && env -u CLAUDE_PROJECT_DIR bash -c "${HOOK_CMD}") 2>/dev/null)"
    assert "wiring denies with CLAUDE_PROJECT_DIR unset" DENY "$(verdict "${out}")"
    out="$(printf '%s' "${DISPATCH_PAYLOAD}" \
      | env CLAUDE_PROJECT_DIR="${SANDBOX}/empty" bash -c "${HOOK_CMD}" 2>/dev/null)"
    assert "wiring denies when .claude/hooks is absent" DENY "$(verdict "${out}")"
    out="$(printf '%s' "${DISPATCH_PAYLOAD}" \
      | env CLAUDE_PROJECT_DIR="${ROOT}" bash -c "${HOOK_CMD}" 2>/dev/null)"
    assert "wiring denies a remote write end to end" DENY "$(verdict "${out}")"
  fi

  rm -rf "${SANDBOX}"
fi

# The regression this exists for: read_command() is jq, so without jq CMD came out empty,
# every guard cleared its own `[ -n "${CMD}" ]` check and exited 0. Protection absent, output
# identical to a clean pass. Runs one guard, then the dispatcher, on a PATH that has everything
# except jq. awk is what splits the command, so its absence gets the same treatment.
echo "== fail-closed when jq or awk is missing"
NOJQ="$(mktemp -d 2>/dev/null || printf '')"
if [ -z "${NOJQ}" ] || [ ! -d "${NOJQ}" ]; then
  printf '  FAIL could not create a temp dir, so the jq-absent case never ran\n'
  FAILURES=$((FAILURES + 1))
else
  for tool in bash dirname sed awk tr grep cat; do
    src="$(command -v "${tool}" 2>/dev/null)" && ln -sf "${src}" "${NOJQ}/${tool}"
  done
  nojq_out=$(printf '{"tool_input":{"command":"echo hello"}}' \
    | env -i PATH="${NOJQ}" "${NOJQ}/bash" "${HOOKS}/no-force-push.sh" 2>/dev/null)
  if printf '%s' "${nojq_out}" | grep -q '"permissionDecision":"deny"'; then
    printf '  ok   DENY  a guard that cannot read the command denies it\n'
  else
    printf '  FAIL expected DENY with jq absent, got: %s\n' "${nojq_out:-<no output - the guard passed silently>}"
    FAILURES=$((FAILURES + 1))
  fi
  nojq_out=$(printf '{"tool_input":{"command":"echo hello"}}' \
    | env -i PATH="${NOJQ}" "${NOJQ}/bash" "${HOOKS}/guards.sh" 2>/dev/null)
  assert "the dispatcher relays that denial" DENY "$(verdict "${nojq_out}")"
  ln -sf "$(command -v jq)" "${NOJQ}/jq"
  rm -f "${NOJQ}/awk"
  for script in guards.sh no-remote-db-writes.sh no-force-push.sh no-ci-secret-writes.sh; do
    nojq_out=$(printf '{"tool_input":{"command":"echo hello"}}' \
      | env -i PATH="${NOJQ}" "${NOJQ}/bash" "${HOOKS}/${script}" 2>/dev/null)
    assert "${script} denies a command it cannot split" DENY "$(verdict "${nojq_out}")"
  done
  rm -rf "${NOJQ}"
fi

# This file went green while a live bypass sat in the guard it checks, so the scoring itself is
# now checked against guards that are deliberately wrong. Without this, tightening score() is a
# claim nobody verifies until the next silent failure.
echo "== the harness scores broken guards as broken"
STUBS="$(mktemp -d 2>/dev/null || printf '')"
if [ -z "${STUBS}" ] || [ ! -d "${STUBS}" ]; then
  printf '  FAIL could not create a temp dir, so the self-check never ran\n'
  FAILURES=$((FAILURES + 1))
else
  printf '#!/usr/bin/env bash\nprintf %s\n' "'{\"permissionDecision\":\"DENY\"}'" > "${STUBS}/wrong-shape.sh"
  printf '#!/usr/bin/env bash\nif [ 1 ; then\nfi\n' > "${STUBS}/syntax-error.sh"
  printf '#!/usr/bin/env bash\necho oops >&2\n' > "${STUBS}/noisy.sh"
  chmod +x "${STUBS}"/*.sh
  saved_hooks="${HOOKS}"; HOOKS="${STUBS}"
  assert "JSON without a deny verdict is not a denial" \
    BROKEN "$(score wrong-shape.sh 'psql -h prod -c "DROP TABLE t"' | cut -d: -f1)"
  assert "a syntax error is not an allow" \
    BROKEN "$(score syntax-error.sh 'psql -h prod -c "DROP TABLE t"' | cut -d: -f1)"
  assert "unexpected stderr is not an allow" \
    BROKEN "$(score noisy.sh 'pnpm test:unit' | cut -d: -f1)"
  HOOKS="${saved_hooks}"
  rm -rf "${STUBS}"
fi

# == elicitation guard ==
# Node, not bash, and it reads a written path rather than a command - so it needs its own
# payload and cannot go through check(). What it shares with the rest is the failure mode:
# it says nothing when it allows, so a dead one is indistinguishable from a quiet one. Each
# thing it watches therefore gets a refusal and a pass-through: a write to a gated artifact,
# a declared stub, a path it must leave alone, and a rename of something already tracked.
echo "== elicitation guard"
ELICIT="${HOOKS}/elicitation-guard.mjs"
if [ ! -f "${ELICIT}" ]; then
  printf '  FAIL %s is missing, so nothing checks that artifacts were asked about\n' "${ELICIT}"
  FAILURES=$((FAILURES + 1))
elif ! command -v node >/dev/null 2>&1; then
  printf '  FAIL node is not on PATH, so the elicitation guard cannot run at all\n'
  FAILURES=$((FAILURES + 1))
else
  # The guard reads the point list and the committed ledger from the repository it runs in, so
  # in a repo whose adoption already answered these points the DENY cases would score the
  # mechanism working as a failure. The cases run in a scratch repository instead: no ledger,
  # no fired question, one tracked file - the state their expectations were written for.
  FIX="$(mktemp -d 2>/dev/null || printf '')"
  if [ -z "${FIX}" ]; then
    printf '  FAIL could not create a scratch repo, so the elicitation cases never ran\n'
    FAILURES=$((FAILURES + 1))
  else
    git -C "${FIX}" init -q
    mkdir -p "${FIX}/.claude/elicitation"
    cp "${HOOKS}/../elicitation/points.json" "${FIX}/.claude/elicitation/points.json"
    printf 'tracked\n' > "${FIX}/tracked-file.txt"
    git -C "${FIX}" add -A
    git -C "${FIX}" -c user.name=suite -c user.email=suite@local commit -qm fixture
    elicit() { # elicit <json payload>
      # Node can fail in a way the bash guards cannot: a crash writes to stderr, exits nonzero
      # and leaves stdout empty, which verdict() on its own reads as `allow`. Two of the three
      # cases below expect exactly that, so a dead guard would score two passes.
      local err out st
      err="$(mktemp)"
      out="$(printf '%s' "$1" | (cd "${FIX}" && node "${ELICIT}") 2>"${err}")"
      st=$?
      if [ "${st}" -ne 0 ] || [ -s "${err}" ]; then
        rm -f "${err}"
        printf 'BROKEN'
        return
      fi
      rm -f "${err}"
      verdict "${out}"
    }
    assert "a gated artifact with nothing asked is refused" DENY \
      "$(elicit '{"tool_name":"Write","tool_input":{"file_path":"docs/roles.md"}}')"
    assert "a declared stub is allowed through" allow \
      "$(elicit '{"tool_name":"Write","tool_input":{"file_path":"docs/personas.md","content":"adopt.personas: absent"}}')"
    assert "a path no point gates is left alone" allow \
      "$(elicit '{"tool_name":"Write","tool_input":{"file_path":"src/index.ts"}}')"
    # A rename reaches the agent as a shell command, not a write, and it is the move that did
    # the damage this guard exists for. The tracked path comes from the scratch repo, so the
    # case is the same in every repository this suite ships to.
    TRACKED="$(git -C "${FIX}" ls-files | head -1)"
    assert "moving a path the repository already tracks is refused" DENY \
      "$(elicit "$(printf '{"tool_name":"Bash","tool_input":{"command":"git mv %s moved-aside"}}' "${TRACKED}")")"
    # The destination-first spellings. Detached `-t DIR` was handled; attached `-tDIR` and
    # `--target-directory=DIR` read as unknown flags, so the only source was popped as the
    # destination and a gated tree moved with the guard silent.
    assert "moving a tracked path with --target-directory=DIR is refused" DENY \
      "$(elicit "$(printf '{"tool_name":"Bash","tool_input":{"command":"mv --target-directory=moved-aside %s"}}' "${TRACKED}")")"
    assert "moving a tracked path with -tDIR is refused" DENY \
      "$(elicit "$(printf '{"tool_name":"Bash","tool_input":{"command":"git mv -tmoved-aside %s"}}' "${TRACKED}")")"
    assert "moving a tracked path with -t DIR is refused" DENY \
      "$(elicit "$(printf '{"tool_name":"Bash","tool_input":{"command":"mv -t moved-aside %s"}}' "${TRACKED}")")"
    assert "moving a file the repository never tracked is not this guard's business" allow \
      "$(elicit '{"tool_name":"Bash","tool_input":{"command":"mv untracked-scratch.tmp elsewhere.tmp"}}')"
    assert "an ordinary shell command is not read as a rename" allow \
      "$(elicit "$(printf '{"tool_name":"Bash","tool_input":{"command":"ls %s"}}' "${TRACKED}")")"
    # A malformed call payload is a different failure than a malformed points file: this is the
    # guard's own stdin, not something it reads off disk after parsing that stdin successfully.
    assert "a payload that does not parse as JSON refuses the gated write" DENY \
      "$(elicit 'not json at all')"
    # A points file that exists but does not parse is not the same as none declared: the gate
    # is declared, a guard that cannot read it has not checked anything, so it refuses.
    cp "${FIX}/.claude/elicitation/points.json" "${FIX}/points.json.good"
    printf '{ not json\n' > "${FIX}/.claude/elicitation/points.json"
    assert "a points file that does not parse refuses the gated write" DENY \
      "$(elicit '{"tool_name":"Write","tool_input":{"file_path":"docs/roles.md"}}')"
    mv "${FIX}/points.json.good" "${FIX}/.claude/elicitation/points.json"
    # Two of the three above expect `allow`, and a guard that never ran also produces no output.
    # So the scorer is shown catching a dead one, on the same payload that legitimately passes.
    printf 'throw new Error("dead");\n' > "${FIX}/crash.mjs"
    saved_elicit="${ELICIT}"; ELICIT="${FIX}/crash.mjs"
    assert "a guard that throws is not read as a pass-through" BROKEN \
      "$(elicit '{"tool_name":"Write","tool_input":{"file_path":"src/index.ts"}}')"
    ELICIT="${saved_elicit}"
    rm -rf "${FIX}"
  fi
fi

echo
if [ "${FAILURES}" -eq 0 ]; then
  echo "all guards behave as specified"
  exit 0
fi
echo "${FAILURES} guard check(s) failed" >&2
exit 1
