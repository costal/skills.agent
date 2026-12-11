---
name: test-etiquette
description: How tests are written, placed and fixed. Use when writing, reviewing or deleting unit, component, integration, contract or BDD tests, when a test fails, or when deciding whether something needs a test at all. Tests exist to show features work correctly; a source defect a failing test reveals is handed to the code-etiquette skill.
---

# Test Etiquette

## Why tests exist

**A test exists to show that a feature works correctly:** that it produces the output it is meant to, the way the people who use it rely on it. That is the only reason to write one, and it includes reproducing a defect before fixing it: that test assesses the very behavior being fixed. A shallow test is one with no bearing on the feature's behavior, written for the sake of having a test. It passes while the feature is broken, or fails while the feature works, and either way it teaches the team to distrust the suite.

**Every test has a cost.** It runs on every change and is maintained for as long as it exists. Too many tests slow every change without telling anyone more about whether the product works. So the suite holds the fewest tests that show the features work, and each behavior is tested once, at the one place that can show it.

**A test's cost is the load of its run, paid on every run.** The fast lanes — pre-commit, pre-push and the quick loops that run on every change — pay that cost constantly, so a test that starts a browser, a database or the app process slows every change. A test pays for the resources it needs and nothing less: when it needs more to run than it shows, the suite is slower without learning more. Choose the cheapest tier that shows the behavior and reuse the setup its tier already has instead of paying it again per test. The slow tiers stay out of the fast lanes: pre-push only re-affirms what already ran locally, and a merge to master runs the full suite, where every tier runs.

**A failing test is a defect until its cause is found.** First check that the test itself is right: its expectation, its tier, its setup. Then let it tell you about the code. A test is never made to pass by weakening its assertion, mocking the thing it tests, or working around the real wiring, because a test that passes that way no longer shows anything. A defect in the source is fixed under the code-etiquette skill.

## The suite follows the shape of the code

A suite that only grows litters: each change adds tests, and the ones it made redundant stay and run
on every change. So the suite holds only tests that show something no other test shows, and it
changes shape as the code does.

- **Tests rise as functionality grows.** When pieces grow into one concern, its test rises to the
  tier whose question the grown concern answers, so one run shows the whole concern: pieces joined
  into one module get one test of that module; pieces joined into a flow across environments, one
  integration test; a user's journey, one BDD scenario. It rises no higher than that question.
- **Fundamental code is tested once, where it is fundamental.** When what features shared is
  centralized into one abstraction (the software-engineering skill's "Abstract by depth"), the
  abstraction is tested once, at its own level, and the features' tests of the same mechanics are
  pruned. Each feature keeps tests only of what is its own: the state it supplies and the behavior
  that follows from it.
- **A test that shows nothing is removed:** its behavior was removed or replaced, another test now
  shows it, or it re-asks what a higher tier answers.
- **Pruning is part of the change.** The change that grows, lifts or removes code removes the tests
  it made redundant, never later.

## The tiers

Each tier answers one question. A behavior belongs at the tier whose question it answers. A tier never re-asks a question another tier already answers.

| Tier | The question it answers | How to write one |
|------|-------------------------|------------------|
| **Unit** | Does foundational code, the code other code derives from, give the right result? | [unit-tests.md](references/unit-tests.md) |
| **Component** | Does one component behave correctly for the person using it? | [component-tests.md](references/component-tests.md) |
| **Integration** | Does behavior that crosses environments work: the store and the network, storage and sync, a worker? | [integration-tests.md](references/integration-tests.md) |
| **Contract** | Does an API answer exactly as its contract says? | [contract-tests.md](references/contract-tests.md) |
| **BDD** | Does a user's flow of behavior, from start to finish, end correctly? | [bdd-tests.md](references/bdd-tests.md) |

**Where each tier lives, its tools and its shared harness are the repository's.** Read its rules or
test docs before writing one; with none, follow where its existing tests of that tier sit. A
repository that has no tier at all (no contract tests, say) asks that question at the nearest tier
it has, and says so.

A feature's behaviors include its branches, states and failures. [variation-coverage.md](references/variation-coverage.md) shows how to find them. Time-dependent code runs on a fake clock: [time.md](references/time.md).

## Writing a test

1. **Name the feature output the test proves correct.** If there isn't one, don't write the test.
2. **Pick the cheapest tier whose question it answers.**
3. **Look for a test that already shows it,** at that tier and the ones around it. If one does, extend it instead of adding another.
4. **Read the tier's reference and test the real subject.** Mock only the boundary that tier names. Assert what the user, or the store, ends up with.
5. **Prune.** List the tests the change makes redundant: the same behavior shown elsewhere, the pieces of what the risen test now shows whole, the features' tests of mechanics now fundamental, tests of code the change removed. Delete them, folding into the risen test only a result it cannot otherwise show.

Then report which existing tests you checked, which you deleted or folded and why, and why the new one adds something the rest don't.

## When a test fails

1. Run the failing test and read it: is its expectation what the feature is meant to do?
2. Check it against its tier's reference (environment, render, network mocks, store, fixtures), and fix the test if it is wrong.
3. If it still fails, decide whether the cause is the test, the environment or the source. It is the source only when all of these hold:
   - the expectation matches the intended behavior;
   - the test follows its tier;
   - the assertion is strict;
   - it fails against the real subject;
   - its environment is set up.
4. A source defect goes to the code-etiquette skill.

## Commands

The repository's own: its rules or package scripts name how each tier runs, and the lint and
dead-code checks a test change must pass. Run the narrowest command that covers the test first, then
the checks the repository requires before a commit.

## Related

- **code-etiquette**: the source change a failing test leads to.
- **The repository's guardrails**: no clutter, sprawl or bypass in tests and harness either.
- **commit**: test-only changes are `test` commits.
