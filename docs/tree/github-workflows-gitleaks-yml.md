A workflow that scans every pull request and every push to `main` for committed secrets,
using the rules in `.gitleaks.toml`.

> **Example.** Someone commits a test fixture with a real API token in it. The pull request
> goes red, and the log names the file, the line and the rule that matched - with the token
> itself redacted. They rotate the token and take it out before anyone merges.

## What it is for

Secrets get committed by accident: a fixture with a live token, a config file saved before it
was templated, a paste into the wrong window. Review is the last cheap moment to catch that.

On a pull request the scan reads only the commits that change brings in, so it never fails
you for history you did not write. The `gitleaks` version is pinned and its download is verified
against the published checksum.

## What it is not for

Undoing a leak. A secret that reached a remote is compromised, whatever the next commit
removes. The scan tells you to rotate; it cannot rotate for you.

Do not exclude whole paths to get a green run. Test fixtures are where real keys usually
hide. If a finding is a false positive, allowlist it in `.gitleaks.toml`.

## Decisions behind it

- Secrets are scanned by an established tool wired in as a CI workflow, not by a check the
  standard writes itself -
  [ADR-070](../decision-records/ADR-070-core-guards-stay-self-contained-tools-come-through-a-stack.md).
