---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Our CLI workspace looks like this:

apps/cli/src/
  index.ts  command-line.tsx  errors.ts  prompts.ts
  commands/  components/  testing/

prompts.ts has grown to 600 lines. It holds the Prompter interface (show, menu, select, text, confirm), a line-based Prompter that reads answers from piped stdin, and an Ink-based Prompter that reads single keypresses at a terminal. The Ink one uses four small Ink components (Menu, OptionSelect, TypedAnswer, YesNo) and one hook (useSettled). Biome also flags an import cycle: the Ink prompter imports the Prompter type from prompts.ts while prompts.ts imports the Ink prompter to choose between the two. I want to split prompts.ts up and pull the interface into its own file to break the cycle. Where does each new file go and what is each called? Don't change any files: write the proposed tree and a one-line reason per file to answer.md.
