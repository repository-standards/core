# Quick start

One line to your agent. There is nothing to install and nothing to build, as long as the
machine has [Node and `jq`](#if-your-setup-is-different).

```
> adopt this repo to repositorystandards.com
```

The agent reads the standard, works out whether your repository is new or has years of
history, and asks you what it cannot work out for itself.

## Three more lines

**See the number first.** Nothing is changed:

```
> score this repo against repositorystandards.com - count the work, do not do it
```

**Update later, when the standard has moved.** You get the delta, not a re-scaffold, and
your recorded deviations survive it:

```
> update me to the latest repositorystandards.com
```

To be told when there is something to update to, pin `@repositorystandards/core` exactly
as a devDependency and run `npx repository-standards check` in CI. That package is the
only update channel - without it nothing tells you
([staying current](method/self-verify.md)).

**What leaves your machine.** When an adoption finishes, the agent asks once whether to send an
anonymous count (technology, version, drift, date). Nothing is sent without a yes, and
`REPOSTDS_NO_TELEMETRY=1` turns the question off ([details](../SECURITY.md)).

**Bring the Node stack along.** Both layers, one number:

```
> adopt this repo to repositorystandards.com with the Node stack
```

## What you get back

A tree in your repository: specs by capability, decision records, a roles roster, a
backlog and `scripts/`. From then on anyone can check the claim, including your CI:

```
node scripts/self-verify.mjs
```

It exits non-zero on any failure and prints drift as a number. Not "we follow a standard",
but "we are this far from it, and here is the list".

## If your setup is different

**Your agent cannot browse.** Fetch the standard once and point at the checkout. It is a
cache you read, not a dependency, so add it to `.gitignore`:

```
npx degit repository-standards/core .repository-standards
```

```
> adopt this repo to repositorystandards.com, using the checkout in .repository-standards/
```

**You would rather install a Claude Code plugin.** Same adoption, nothing to fetch by hand:

```
/plugin marketplace add repository-standards/core
/plugin install repositorystandards@repositorystandards
/repositorystandards:align-to-standards
```

**You need Node and `jq`.** Without `jq` the shipped guards deny every command rather than
pass it unchecked.

**Your agent is not Claude Code.** The skills ship in Claude Code's format. Port them to
your agent's own mechanism, strictly - a skill that paraphrases the loop does something
else.

## Now find yourself

Read the page that is yours, not all of them.

| You | Go here |
|---|---|
| Decide what the product should do | [Product Owner](method/product-work.md) |
| Build it | [Developer](method/dev-work.md) |
| Roll this out across a team or a client | [Consultant](method/lead-work.md) |
| Any of the above, mid-task | [Anyone](method/working-with-specs.md) |

Want the whole picture first? [Start here](method/ways-of-working.md) walks the loop once,
end to end. Wondering what the agent handles without being told?
[What it does by itself](method/agent-work.md).
