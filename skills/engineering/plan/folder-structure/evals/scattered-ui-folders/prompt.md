---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Our CLI's source looks like this:

apps/cli/src/
  index.ts  command-line.tsx  streams.ts
  commands/      one module per CLI command (effect/cli)
  primitives/    Ink building blocks: Paragraph (text with a tone), List, Grid, Heading
  views/         reusable parts that say something: Section, Done, Hint, AskAgain
  presenters/    one Ink page per command result, e.g. presenters/evidence/SourceCoverage.tsx
  inputs/        functions that ask one question through our Prompter port: keptText, choice, commaList, menu
  prompter/      the Prompter port: index.ts (interface), lines.ts (line adapter), keys/ (Ink key adapter)
  testing/

These UI folders feel scattered. How should they be organised and named? Don't change any files: write the proposed tree, the reason for each name, and any source you rely on to answer.md.
