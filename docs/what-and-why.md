# What this is, and why

An actual, single source of truth, guarded by AI: specs, decisions and knowledge live in
the repository, and when one of them changes, the framework makes the rest follow.

## The problem

Most teams keep what they know in four places at once: tickets, a wiki, a chat thread and
somebody's head. The code moves. None of the four do.

Nobody is lying. Everyone is editing a different copy. The decision is in a thread from
March. The reason is in the head of someone who is about to leave. The wiki says one thing
and the code does another.

So settled questions get argued again, new people onboard by archaeology, and an AI agent -
the most literal reader you will ever work with - builds on whatever it finds, stale or not.

## The idea

Business, product, engineering and AI work through **one living repository**. What the
product should do, why it was built this way, who decided and what is still open all sit
next to the code and are versioned with it.

Three things make that hold:

- **One place.** Nobody keeps a second board, wiki or tracker in sync by hand.
- **Coupled.** A change to the code, a spec or a decision is not finished until the others
  agree with it. Checks refuse the pull request otherwise.
- **Open to everyone.** A product owner states behaviour in plain language and is walked to
  something a developer can build. Nobody has to write code to contribute.

## What you get

- **A tree with a home for everything.** Specs by capability, decision records, roles, a
  backlog, sprints, discovery notes, ideas.
- **Skills your agent runs.** You describe the situation in plain words and the agent picks
  the procedure. There are no commands to learn.
- **Checks that run in CI.** Dependency-free Node scripts. They report how far the
  repository is from the standard as a number, with the list behind it.
- **A guided way in.** A new repository is interviewed and scaffolded. An existing one is
  read first, then aligned in waves - never one giant pull request.

## What never bends

1. **The repository is the source of truth.** Not a wiki, a deck, a tracker or memory.
   What must live elsewhere gets a pointer and an owner, never a copy.
2. **Living, in place.** The current version is the truth and git is the history.
3. **A decision is recorded or it does not exist.** A guess is never written up as a
   decision.
4. **The process runs itself.** Hooks and checks, not human memory.
5. **Compliance is a number.** You can always ask how far off you are.
6. **Right-sized.** A solo project carries the core, not the ceremony. Deviating is fine
   when it is recorded.
7. **Nothing in the repository the public should not see.**

## The bet

Repositories that explain themselves outlive the people who wrote them. With agents doing
more of the work, that stops being hygiene and becomes leverage: the repository is the
team's memory, its onboarding and its audit trail, for every person and every agent that
comes next.

## Where to go next

- [Quick start](quick-start.md) - one line to your agent.
- [How to use this project](method/ways-of-working.md) - the loop, and the sentences you say.
- [Adopt](method/adoption.md) - the full path in, for a new repository or an old one.
- [FAQ](faq.md) - the uncomfortable questions, including who is using this.
