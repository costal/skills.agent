---
name: engineering-research
description: Evaluate implemented work or a proposed design against the standard approaches to the same problem, from primary sources (a library's intended use and its source at the installed version, specs, established projects). Use when reviewing how something was built, choosing between approaches or libraries, deciding whether a failing mechanism needs a fix or a redesign, judging whether a pattern is right, or answering "is this the right way to do X", "how do others solve this", "should we switch to Y", even when the request only names a library, a mechanism or a bug that keeps coming back.
---

# Engineering research

Code is judged against how the field solves the same problem, not against what came to mind first.
Most problems a codebase meets have a standard solution: a library's intended use, a specification,
a pattern that established projects have converged on. Work that departs from it should do so on
purpose, for a reason the comparison shows.

This skill is about evaluating engineering work. Gathering facts on a general topic into a note is
the research skill.

## Principles

- **Primary sources only.** The authorities are:
  - a library's own documentation, and its source at the version installed;
  - the specification;
  - the code of established projects that solve the same problem.

  Blog posts and answers from memory are leads to check, never evidence. A library's behavior is
  read in its code, because documentation and memory both lag the release.
- **Silence is a finding, never a gap to fill.** Where the documentation and the source do not
  state how something behaves (a sequence, an edge case, an interaction), the finding says they do
  not, and the decision goes to the user. Reasoning, one probe or a stand-in (an emulator, the
  underlying engine on its own) is never presented as what a library or platform recommends, and
  no work that touches stored data is built on it.
- **Start from what was built and why.** The plan or issue that chose a design holds its
  constraints. A comparison that ignores them answers a different question. When a constraint
  changes, read the original plan in full and the library's intended use first, and say why it was
  chosen and what exactly changed before offering another design: a design that matches the
  library's intended use is kept, and the new constraint is met around it.
- **Documentation before trial.** When a tool misbehaves or a question is about its setup (a
  layout, a pool, an environment, CI), its own guides and configuration are read first and the
  documented setup is proposed. Measurement confirms what the documentation predicts; it never
  replaces reading it, and no temporary edit or one-case setting stands in for it.
- **Weigh fairly.** Name each approach's strengths before its gaps. Size each verified gap:
  - a small adapter that closes it;
  - or a real flaw in the approach.

  Treat the current version of a library as the baseline, never an older one.
- **Root cause before redesign.** When a mechanism under a standard stack fails, the failure is
  usually in how it is used. Trace it into the stack's own code and configuration before proposing
  to replace it.
- **Every claim cites its source:** a URL, a file and line in the dependency, or a section of the
  spec.

## Procedure

1. **State the question:** what is being evaluated, and the decision it informs.
2. **Describe what was built,** from the code, with the plan or issue that chose it and its
   constraints.
3. **Find the standard approaches.** For each one:
   - the problem it solves;
   - where it is used;
   - what it costs.

   Include the intended use of the libraries already in the repository.
4. **Compare them** with the implementation on the question's terms: correctness, failure modes,
   complexity, maintenance. Set what each approach does well beside each verified gap, and size each
   gap.
5. **For a failure,** trace it to its root cause in the stack before comparing alternatives.
6. **Conclude** with a recommendation, its trade-offs, and what would change it. Each claim is
   cited.

## Where findings go

- **In the conversation, or the plan it informs:** a table comparing the approaches, then the
  recommendation.
- **A decision it changes** is settled with the user, through the planning process, before any code
  changes.
- **A broad reading question** (many sources, a long survey) is handed to the research skill's
  background agent, and this skill evaluates what it returns.
