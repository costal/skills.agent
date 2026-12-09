# App

The root mission. Its base is the default branch, which production runs. Everything in the core's
decorum applies; this file adds what is the app's own.

## Work on the default branch

- **An issue in no project** branches from `origin/<default branch>` (decorum 2), and its pull
  request targets it.
- **Work with no issue** (a chore, a skill or rule, a doc, a small fix with no plan) is committed
  on the default branch locally, with no footer; only the user pushes it.
- **Tooling is an issue only when the user declares it one.** Builds, checks, hooks, CI, release
  and deploy work becomes a tooling issue (the workspace's tooling template, if it has one) only
  when the user explicitly asks for one; it then branches from the default branch and lands like
  any issue. Any other tooling work, planned or not, is a follow-up chore: committed on the default
  branch, typed `ci`, `build`, `chore` or `docs`, with no `Ref` or `Fixes`.

## Production defects

- **Reproduce on the default branch's code**, which production runs; a project base is not
  deployed.
- **Where the fix goes:** a small fix with no plan is committed on the default branch locally. A
  fix that went through plan mode and got its own bug issue branches from the default branch like
  any issue.
- **Small is weight and lines together.** Before deciding a fix needs no issue, judge its weight:
  what depends on the code it changes (a store binding, a shared contract, a critical path) and
  whether it changes that code's promises. A few lines in code many depend on is not small: it is
  planned and gets its own bug issue.
- **A bug in a released version stands alone:** no parent issue and no project, even when an issue
  inside a project caused it. The causing issue is named in the description only. Attaching it to
  a parent or a project is the user's call, asked through the question prompt.

## Releases

A release is the issues that have landed on the default branch since the last one; the version and
the changelogs are worked out from them.

- **Every issue's Release note is posted with its closing commit,** before any release
  ([issue](issue.md)): a release that would introduce an issue without one stops on it.
- **The version follows the cadence:** a patch per release, the minor once an initiative is
  Completed ([initiative](initiative.md)), the major only by hand. No other scheme, unless the
  repository's rules set one.
- **A release moves the default branch.** Before the release command, a merge of a release pull
  request, or any step that pushes or moves the default branch, list the commands and their
  effects for the user and wait for their go-ahead. One go-ahead covers every step listed: they all
  run to the end, with no second stop planted among them.
- **"Release and deploy" runs the repository's own commands,** as its rules name them, from an
  up-to-date default branch. Never wait on CI, watch a run or dispatch a deploy workflow in their
  place.
- **A release notes format is one format.** A change to how notes are set (grouping, labels,
  bullets) reaches every place they render (a changelog page, an announcement post), with a test on
  each.
