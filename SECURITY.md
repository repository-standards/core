# Security policy

This repo ships documentation, templates and dependency-free guard scripts. The
realistic security surface is the guard scripts an adopter runs
(`standard/scripts/`, `tools/`) and the CI templates the tree ships.

## What leaves your machine

The shipped guard scripts send nothing. Two steps of the adoption skill can, and
each asks first and sends nothing without a yes:

- **The adoption ping.** Asked once, when an adoption finishes. A yes sends one
  `POST` to `https://stats.repositorystandards.workers.dev`, a small counter this
  project runs (source: `services/adoption-stats/`), with exactly six fields:
  `event` (always `adoption_completed`), `stack`, `standards_version`, `drift`,
  `fully_aligned` and `date` (the day, no time). No repository name, no code, no
  identifier. The skill also reads the public count before and after. The service
  stores those six fields and not the IP address or headers, though Cloudflare,
  which hosts it, sees the request like any web host. Set
  `REPOSTDS_NO_TELEMETRY=1` and it neither asks nor sends.
- **The run record and friction reports.** These are public GitHub pull requests or
  issues from your own account. You see the exact text before you are asked.

The landing page at repositorystandards.com reads the same public count from your
browser when you open it. It sends no fields.

## Reporting

**Use [a private security advisory](https://github.com/repository-standards/core/security/advisories/new)** -
it reaches the maintainer without disclosing anything, and it works today. Please do not
open a public issue for anything exploitable before it is fixed.


Found something - a guard that can be tricked into passing, a template that
lands an unsafe default, a secret-scanning gap? Email
**bodurkalukasz@gmail.com** with the details (file, scenario, impact). You will
get an answer within **7 days**. Please do not open a public issue for anything
exploitable before it is fixed.

## Not secrets

No credentials, tokens or tenant ids live in this repo, by rule (the shipped
`gitleaks` config and the standard's own R19 enforce it). If you find one
anyway, that is a security report - see above.

(The `standard/SECURITY.md` file is the *template* adopting repos fill in - this
file is this repo's own policy.)
