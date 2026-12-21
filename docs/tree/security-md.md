Where someone who found a vulnerability in your project sends it, and what happens next.

> **Example.** A researcher finds a way to read another customer's invoices. They open
> `SECURITY.md`, see a private contact and "expect an acknowledgment within 3 business
> days", and write to you instead of opening a public issue. You fix it before anyone else
> knows.

## What it is for

So a report reaches you privately, and the reporter knows it will. Without a contact and a
response window, the fastest path left is a public issue.

The file ships with two placeholders, `{{SECURITY_CONTACT}}` and `{{RESPONSE_WINDOW}}`,
because only you know the answers. Fill them at adoption - a placeholder left in is a report
that goes nowhere.

## What is inside

Three short paragraphs: how to report, what is in scope, and the rule that no secrets live
in the repo. That last one is enforced by the secret scan configured in `.gitleaks.toml`.

## What it is not for

- Your security design. How auth works and which controls you chose is a decision record;
  the axes it must answer are listed in the
  [security baseline](../method/security-baseline.md).
- A promise you cannot keep. "Within a week" that holds beats "within 24 hours" that does
  not.
- Anything the reporter does not need at that moment.

## Decisions behind it

- Secrets never enter the repo, and the security baseline is a recorded decision -
  [R19](../../standard/SPEC.md).
