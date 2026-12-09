---
name: software-engineering
description: The fundamentals of software engineering as abilities to exercise on every change - understanding code before changing it, modeling the concepts a request names, seeing what code shares and abstracting it by depth, placing code and directing its dependencies, respecting contracts, reusing before writing, keeping a change economical, and showing it works. Use before planning or changing source in any workspace, and whenever deciding where code goes, what it is called, whether to extract or lift an abstraction, or how a change reaches its dependents, even when the request says only "add", "fix", "refactor", "extract", "clean up" or "where should this live".
---

# Software engineering

Code is read and changed far more often than it is written. What makes it cheap to change is a
structure that mirrors the concepts it serves: each concept in one place, each place depending only
on what is more general than itself, and each abstraction hiding more than it exposes. The abilities
below build and keep that structure. They hold for any codebase.

## The abilities

### 1. Understand before changing

A change made on a guess about how code behaves fixes the guess, not the code.
- **Read what exists:** the code itself, its siblings that handle the same concern, its history,
  and the plan that chose its design. The reason a design was chosen is part of the design.
- **State behavior from the implementation.** That means our code, or a library's at the version
  installed, never memory or a library's reputation.
- **Before touching shared code, find what depends on it.** Its dependents are what a change to
  it reaches.

### 2. Model the concepts

Code is a model of a domain, and the model is only as clear as its concepts.
- **Map the request onto the code.** Find the concepts the request names, and the code that
  already embodies each one.
- **One concept has one name and one home.** Work that overlaps an existing concept folds into
  it, instead of starting a parallel one beside it.
- **Keep each concept at its simplest:** what the people using it would call it, holding only what
  they would expect it to hold. Simplifying one concept never drops another the request named.
- **An ordinary word is not a new concept.** A word a request uses to describe something takes the
  codebase's existing name for it, or stays a plain word; it never becomes a type, a component or a
  heading of its own.
- **Name things by their role in the domain,** never by the mechanism or library behind them.
  The mechanism changes; the role does not.

### 3. See what is shared

Abstraction starts with recognizing that two pieces of code are one concept in different clothes.
- **The signs:** the same shape, the same decisions, the same reasons to change.
- **Tell it apart from coincidence.** Code that looks alike but changes for different reasons is
  not shared, and joining it couples things that should move apart.
- **Lift on the second real consumer, never earlier.** One instance shows a need; two show its
  shape. An abstraction made for one caller guesses the shape, and usually guesses wrong.

### 4. Abstract by depth

A good abstraction gives a small interface over a lot of behavior, so its callers know little and
get much.
- **It knows the shape, never its consumers.** It is a contract or port that consumers plug into,
  and it names none of them. A central list of consumers, or a module that imports each consumer to
  switch it on, is a catalog: every new consumer then edits the center.
- **Consumers supply what is their own:** the lower-order state, configuration or handlers.
  The abstraction supplies the rest.
- **One consumer's different behavior lives in that consumer,** reading state or a port the base
  offers. The base never changes its behavior for every consumer to suit one; at most it gains the
  extension point, exposing what it already holds.
- **The deletion test.** Deleting a deep module would scatter its complexity back into every
  caller. Deleting a shallow one would only move a few lines. A shallow module is indirection, not
  abstraction.
- **Fundamentals rise.** As more of the codebase relies on an abstraction, raise it up the chain
  of abstractions, to the nearest common parent of all who use it.
- **The copies it replaces are deleted in the same change, with their tests.** Isolated code has
  become fundamental code, and it is tested once, where it is fundamental.
- **The change that brings a second instance of a concern lifts what they share.** What waits for
  a plan is changing an existing contract (ability 6), never the lift itself.

### 5. Place code and direct its dependencies

Where code lives decides who can reach it, and the direction of its dependencies decides what can
change without breaking what.
- **Code lives at the lowest level that serves all its consumers.** Lower and its consumers can't
  reach it. Higher and it drags in what it doesn't need.
- **Dependencies point toward the more general and more stable code, and one way.** Parts that
  depend on each other in a cycle can only be understood, tested and changed together.
- **A boundary is kept, never loosened** to let a change through. A change that needs to cross one
  has found a design problem.

### 6. Respect contracts

Every interface other code relies on is a contract: a signature, a type, a shape, a schema, a
protocol.
- **Risk scales with dependents.** The more code relies on a module, the more a change to it
  propagates.
- **Change a contract deliberately.** Pin its behavior with a test first, and change it through a
  plan that names every consumer it reaches.
- **Validate input where it crosses a boundary:** the network, the disk, the user, another
  process. Past the boundary, trust the types.
- **Design failure as a first-class path:** what fails, what the caller sees, what is logged.
  It is never an afterthought caught at the top.

### 7. Reuse before writing

Most code worth writing has been written, and code that already exists is already tested and
understood.
- **Look in order:** first what the repository already has, then the established library for a
  specialized mechanism, and only then write it by hand.
- **Hand-writing what an existing tool already does is a defect.** Older code that does so is a
  debt to name, not a precedent to copy.
- **Trivial code is ours.** A dependency for a few obvious lines costs more than it saves.

### 8. Keep the change economical

A change should leave the codebase smaller in concepts, even when it grows in features.
- **Fix the root cause, once, where the concern is shared.** A fix applied to one sibling and not
  the others is incomplete.
- **Keep the diff to what the task needs.** Delete what the change replaces: dead code, exports
  it made unused, and tests that show nothing anymore.
- **Build for the current requirement,** with room to extend, never for imagined ones.
- **Never work around a defect.** A bypass, a silenced check or a special case for a test hides
  the problem from everyone who comes later.

### 9. Show it works

A claim about code is a claim about evidence.
- **A behavior is shown** by a test at the tier that owns it, a measurement, or the software
  running.
- **"It should work" is a hypothesis.** Run the thing that would prove it wrong.

## Procedure

Before and around every change:

1. **Understand:** read the code, its siblings and its history, and find its dependents.
2. **Model:** name the concepts the change touches and find each one's home.
3. **Shape:** decide how the change fits.
   - It extends an existing home.
   - It lifts a shared concern, because this is the second instance.
   - Or it is placed at the lowest level that serves its consumers.
4. **Contracts:** list the contracts it changes. Each one is pinned by a test, and is planned
   when it has dependents.
5. **Reuse:** check that nothing it writes already exists in the repository or a library.
6. **Change, then prune:** remove what the change replaced, and the tests that it made
   redundant.
7. **Verify:** show the behavior works, at the tier that owns it.
