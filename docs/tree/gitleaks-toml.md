The settings for the secret scan. The `gitleaks.yml` workflow runs the scan; this file says
what counts as a finding and what is a known false alarm.

> **Example.** Someone pastes a meeting transcript into `docs/discovery/`, and it contains a
> live API token. The scan runs on the pull request and fails it. There is deliberately no
> blanket exception for `docs/`, because pasted notes and runbooks are where real
> credentials most often land.

## What it is for

Secrets reach a repo by accident - a test fixture with a real token, a config committed too
early, a paste into the wrong file. The scan is the last cheap moment to catch one. After a
push, the only honest fix is to rotate the secret.

## What is inside

- gitleaks' default rules, switched on.
- An allowlist for files that only look secret: `.env.example`, `.env.sample`, lockfiles,
  and placeholder text such as `your-key-here`.
- A narrow allowlist for the sha256 hashes stored in the standard's manifest files.
- A commented example for adding a rule for your own vendor's keys.

## What it is not for

- Blanket path exclusions. Excluding `test/` makes the scan pass and lets a real key
  through.
- An allowlist entry with no stated reason. It looks the same as one added to make the
  build go green.
- Un-leaking anything. A secret that reached a remote is compromised, whatever the next
  commit removes.

## Decisions behind it

- Secrets never enter the repo, and the shipped scan should gate CI -
  [R19](../../standard/SPEC.md).
