# Issue

The unit of work of a mission. Its base is its mission's: its project's branch, else its
initiative's (the default branch until another exists). Everything in the core's decorum applies;
this file adds what is the issue's own. Its shape comes from the workspace's templates
([The workspace is the reference](../SKILL.md#the-workspace-is-the-reference)).

## Types

An issue is one of these kinds, each recorded with the workspace template for it (read with
`list_templates`; the names vary by workspace):

| Kind | What it is |
| ---- | ---------- |
| Feature | new functionality a user meets |
| Sub-feature | a part of a feature that ships or tests on its own, or that another issue could block on |
| Bug | a defect in work already merged into its base |
| Improvement | a measured gain to something that works (speed, size, cost) |
| Tooling | builds, checks, hooks, CI, release or deploy, only when the user declares it one |

When the workspace has no template for a kind, record it without one and say so.

## Record a plan

1. **Divide the plan into issues** by its work, before creating any. List the plan's parts and,
   for each, assess:
   - **Amount of work:** how much it changes (modules, consumers, screens).
   - **Context:** the domain it serves and what a reader of the product sees change. The
     workspace's projects (`list_projects`, with their summaries) are the definitive contexts of
     the application: parts that fall under different projects diverge in context. Projects are
     not exhaustive: a part that no project's goal covers keeps its own context, and is never
     fitted to the nearest project for having one.
   - **Technicality:** the layer and mechanism it works in (storage, a pipeline, an interface).

   A part that is large and diverges from the rest in context or technicality is an issue of its
   own, in the project whose context it falls under, or in none when no project's does, ordered
   with `blocks` / `blockedBy` against the issues that need it. A small part, or parts that share
   their context and only work together, are phases of one issue. Then assess the whole, as the
   parts were: when its goal warrants a project, by its amount of issues or its complexity, suggest
   one ([Is the plan a project?](project.md#is-the-plan-a-project)). Show the division (part,
   amount, context, technicality, issue or phase, and the project suggested with its reason) and
   confirm it with the user before creating anything; every issue then follows the steps below.
   - **The user names the issues.** When the request asks for one issue, it is one issue. Anything
     else asked beside it (setting up a label, a template, a rule) is a follow-up to do, committed
     as a chore with no issue, never a second issue proposed for it.
2. **Pick the kind** from [Types](#types). A part that ships or tests on its own, or that another
   issue could block on, is a sub-feature; anything else is a phase. A confirmed project is
   created first: [project](project.md).
   - **A bug** is only for work already merged into its base. A defect found while its issue is
     still being built is fixed in that issue, on its branch, with a test and `Ref ABC-12`. A bug
     in a released version stands alone: [app](app.md).
   - **Tooling** is a tooling issue only when the user declares it one ([app](app.md)).
   - **In a project none of whose issues is released,** there is no bug or improvement, and work
     that changes a built issue is no new issue: it is that issue's
     ([Before its first release](project.md#before-its-first-release)).
3. **Find it first.** If the plan continues an existing issue (`list_issues` by title, or an ID
   named in the session), update that one; never create a duplicate. Updating records the plan
   exactly as creating does: the division confirmed (step 1), the description rewritten from the
   template (step 4), and every thread posted (steps 6 and 7). Only the `save_issue` call differs,
   with the issue's `id`. An issue planned long before, holding only placeholders, is recorded
   whole when its plan is approved.
4. **Create the issue:** `save_issue` with the team, `assignee: "me"` (the user the session works
   for: an issue is never left unassigned, backlog included), `estimate:` its amount of work in
   points (1, 2, 3, 5, 8), which is what decides whether a plan is a project, `template:` the
   kind's workspace template, which brings the label and properties, and `project` and its
   milestone when it belongs to one. Add the workspace's label for breaking changes when the plan
   breaks stored data or a contract an older client relies on. The title follows the rule below;
   the description is the template's sections filled from the plan, brief, because the threads
   carry the detail. An acceptance criterion is what must function for the work to be complete,
   never how it is built or tidied (a deletion, a tool, a test).
5. **Create sub-features** the same way, with `parentId` set to the feature, then set relations:
   `blocks` / `blockedBy` for order, which is also the order its release lists them in,
   `relatedTo` for context.
6. **Create the threads** with `save_comment` (`issueId`), one top-level comment each, in this
   order: Key concepts (only the business terms the plan fixes, if any), Where it lives (a
   diagram), then one per phase (or per variation for a bug), then the **Map** last. Sub-features
   get their own.
7. **Map:** the flow diagram (```` ```mermaid ````, which Linear renders): a data flow with the
   data's shape at each step, where it is held, what transforms it, what triggers each step
   (background runs such as compaction and cleanup included), the boundaries crossed and the
   failure paths; never a narration of what the user sees. Relations are set on the issue, never
   drawn.
8. **Report** the issue IDs and links, then **ask** which of three it is: start implementing now,
   set it to Todo, or leave it in the backlog. Approval of the plan is not that answer.
   - **A plan recorded as a project** is first asked about at the project's level: whether it is
     Planned (its base set and its status Planned) or stays in the Backlog with no base
     ([Planned](project.md#planned)). Its issues are asked about only once it is Planned.
   - **Todo** means the plan waits as a draft pull request, which Linear sees and moves the issue
     to Todo:
     1. Create the issue's branch from its mission's base (decorum 2) with one commit whose
        message is the starting point (below). GitHub opens no pull request on a branch without a
        commit, so this commit is the one the draft needs.
        - **A plan with a decision record starts from it:** the commit adds the record the plan
          wrote (an ADR, where the repository keeps them), subject `docs(<scope>): <the
          decision>`.
        - **A plan with none** starts from an empty commit: `git commit --allow-empty -F <file>`,
          subject `chore(<scope>): start <the issue's point>`.
     2. Push that branch alone: `git push -u origin <branch>`. Its upstream is its own remote
        branch, never the base.
     3. Open the draft: `gh pr create --draft --base <base> --head <branch> --title "<issue
        title>" --body-file <file>`, its body only `Fixes ABC-12`, then report its link.
   - **The draft exists to move the issue through Linear's statuses.** It is marked ready once,
     when its work starts (below); it is never edited or merged here.
   - **The commit message is the starting point, not the plan:** instead of posting it as the
     draft's body, it is the commit's message. Its subject is the decision record's or the
     start's (step 1); its body a short technical paragraph for whoever starts the work, agent or
     developer, with only what is needed (where the work starts in the code, anything it builds on
     that has not merged). Never the issue's description, criteria or threads: the issue is
     revised as related issues change, and a copy would go stale.
   - **The commit names no issue:** no `Ref ABC-12` and no other magic word. A pull request or a
     commit that names the issue moves it to In Progress, so a commit naming it would start an
     issue that is only in Todo.
   - **The draft links with a closing word:** `Fixes ABC-12`, its whole body. Linear reads
     magic words in a pull request's description; a closing word moves the issue through every
     status, the merge included, where a contributing word (`Ref`) never completes it. The branch
     name, Linear's `gitBranchName`, links it too ([GitHub
     integration](https://linear.app/docs/github-integration)).

## Titles

A title states the point of the issue and nothing else. Linear builds the issue's branch name from
it, so every word of the title ends up in the branch.

- **The point, in six words or fewer,** as someone scanning a list would look for it. Where it is
  done, how, and what else comes with it belong in the description.
- **One point.** A title joined by "and" is two points: keep the one the issue exists for.
- **No type word.** "Feature", "Bug" and "Improvement" are the label's job.
- **Plain words that survive as a branch name:** no punctuation, no code names, no file paths.

| Instead of | Write |
| ---------- | ----- |
| Report a bug from the editor and read it in admin | In-app bug reports |
| Bug: checking one privacy setting unchecks the other when the session loads late | Privacy settings revert on load |
| Improve the pre-push hook so that it only runs affected tests | Pre-push runs affected tests |

## Work it

- **Start** when the user says to: the branch is Linear's `gitBranchName`, from the mission's base
  (decorum 2). A production defect is reproduced on the default branch's code first
  ([app](app.md)). With no Todo branch, a plan's decision record is the branch's first commit,
  before the first phase's.
- **Its pull request opens as its work starts:** a pull request is what Linear reads to move the
  issue to In Progress.
  - **With a Todo draft,** mark it ready: `gh pr ready <number>`.
  - **Without one,** open it with the first phase's commit, never an empty one: `git push -u
    origin <branch>`, then `gh pr create --base <base> --head <branch> --title "<issue title>"
    --body-file <file>`, its body only `Fixes ABC-12`, and report its link.
- **Commit each phase** when the repository's checks pass, `Ref ABC-12` in the footer (the commit
  skill gives the message format), push it to the issue's branch, and go
  straight on to the next phase.
- **Keep it in step.** A phase thread describes what the phase is to build; it is not an
  implementation log, and stays as written.
  - Edit a phase only when what it is to build changes fundamentally (it gains or loses a
    deliverable, or its approach is replaced): that thread, in place, with no reply or note.
  - Never add what was done along the way (a fix, a refinement, a renamed file, a review finding):
    those are in the commits.
  - Tick an acceptance criterion when the tests and checks the work already has cover it; only the
    tick, never a second check by hand.
  - A relation that appears or goes is updated on the issue.
  - A phase thread holds its goal and its changes, never a tests line.
- **Measurements live on the issue.** What is measured for an issue (performance tables, trace
  findings, what is still open) is posted on the thread of the phase it judges as soon as it is
  gathered, and a report the user asks for about the issue's work is posted there too; the terminal
  gets a line saying where. Scratch files are working copies only.

## Land it

The issue's last commit carries `Fixes ABC-12`, and in the same step:

- **Its pull request is completed** as [pr](pr.md) says.
- **Its Release note** is posted: a top-level comment `## Release note` with one line in the user's
  words, saying what the reader gets as they first meet it; an issue of a project not yet released
  is described as it is, never against an earlier state of the project. Every issue gets one; only
  an issue the user labeled with the workspace's internal label goes without.
  - **Judge what the user perceives.** Does the issue change something a user can see, hear or
    feel in their work: a message, a result, a speed, a step? Then it gets a note naming that
    perceptual difference. Or does it work under the hood, where any change it makes could be
    mistaken for something else? Then ask the user whether it is internal, and post its note
    unless they say it is. Internal is the user's decision, never inferred: when they answer that
    it is, add the workspace's internal label then (`addLabels`), in the same step.
  - **A changelog's reader decides its words.** Where the repository keeps a developer changelog
    (every released issue by title, with its issue and pull request) beside an end-user one, the
    Release notes feed the end-user one: the note is written for end users, never for developers.
    The repository's rules say where each lives.
  - **Read it as an end user reading their changelog before posting.** It names what they get, in
    their words: never the code, its structure or a feature still to come, and never what stays
    the same.
- **An improvement's fix explanation** is posted before the work is reported done: a comment that,
  for each fix, names the pattern that cost time, why it cost time, what replaced it and the rule
  that prevents it, with the before and after numbers and what remains. The improvement is not done
  without it, and numbers added to the description never replace it. Its description, when it is
  recorded, carries the measured chart with its source, the data flow before and after with every
  term it relies on explained, and the relevant files.
- **The issue's mission may complete with it:** its milestone ([project](project.md)), its project
  ([project](project.md)).

Then report, and wait: the next issue starts only when the user says so. In a milestone the user
agreed to complete without stopping, its pull request is merged, its branch deleted and the next
issue started instead ([A milestone starts](project.md#a-milestone-starts)). Work after the pull
request merged is a follow-up on the base (decorum 5).

## Checklist

- [ ] The issue records a plan made in plan mode and approved in this session.
- [ ] The plan was divided into issues by amount of work and divergence in context (the
      projects as definitive contexts, never forced onto one) or technicality, a project
      suggested where its goal warrants one, and the division confirmed with the user before any
      was created.
- [ ] Kind chosen by [Types](#types), with the workspace's template; no duplicate issue; assigned
      to the user.
- [ ] Title states the one point in six words or fewer and reads well as a branch name.
- [ ] Description from the template, brief and current; every criterion something that must
      function.
- [ ] Key concepts holds business terms only; none, no thread.
- [ ] Threads in order, one per phase or variation, Map last with a data-flow diagram, on an
      existing issue as on a new one.
- [ ] Sub-features have `parentId`; order expressed with `blocks` / `blockedBy`.
- [ ] The branch came from the mission's base with no upstream of the base; only the issue's own
      branch pushed, its pull request opened with `gh` as its work started.
- [ ] Phase threads still read as what each phase is to build.
- [ ] Criteria ticked from the tests and checks already written.
- [ ] The `Fixes` commit went with its Release note; an improvement has its fix explanation.
