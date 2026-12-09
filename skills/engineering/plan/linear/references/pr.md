# The pull request

An issue's pull request opens as its work starts ([Work it](issue.md#work-it)), titled as the issue
with only `Fixes ABC-12` as its body, so that Linear moves the issue to In Progress. It is completed
when the issue lands.

## Completing it

In the step that [lands the issue](issue.md#land-it), after its last commit is pushed:

```bash
gh pr edit <number> --title "<title>" --body-file <file>
```

- **The title** is `<type>(<scope>): <subject>` in the repository's commit format (the commit
  skill), summarizing the whole pull request, never only its last commit, in at
  most 72 characters.
- **The body** follows this template, ending with the attribution line the conversation gives, if
  any:

  ```markdown
  ## Summary
  <!-- 1-3 bullet points: what and why -->

  ## Changes
  <!-- File-level or module-level list of what changed -->

  ## Testing
  <!-- How to verify: manual steps, test commands, or "N/A" -->

  ## Linear
  Fixes ABC-12
  ```

  Under Linear, `Fixes ABC-12` closes the issue on merge; a pull request that only contributes to
  an issue says `Ref ABC-12`. Never a colon after the keyword.

## Habits

- **Atomic commits:** one logical change per commit, in the repository's commit format.
- **Small, reviewable diffs.** A change too large to review in one sitting is a sign the plan should
  have been divided into more issues ([Record a plan](issue.md#record-a-plan)).
- **The checks are the repository's.** Before completing, run what its rules require for what the
  change touches (typecheck, lint, tests, and any review a rule names).
- **Nothing is merged or deleted here.** Merging is the user's (decorum 4), status is Linear's
  (decorum 7), and work after the merge is a follow-up on the base (decorum 5).
