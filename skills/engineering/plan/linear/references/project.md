# Project

A mission inside an initiative (or inside the app, when there is none): one goal in one domain,
with its feature issues there because they serve it. Its base is `project/<project-slug>`, and its
own pull request into its initiative's base opens as a draft when the base is set, before any of its
work begins; merging it is the user's. Everything in the core's decorum
applies; this file adds what is the project's own. Its shape is the workspace's project template
([The workspace is the reference](../SKILL.md#the-workspace-is-the-reference)).

## Is the plan a project?

Asked of every plan as its work is divided into issues ([Record a plan](issue.md#record-a-plan)),
the way sub-features are. A project is defined by its depth, rated through each issue's Linear
estimate: only a goal whose issues add up to a lot of work is suggested as a project, with its
reason, in the division the user confirms. Several issues of modest estimate stay related issues
(`relatedTo`, `blocks` / `blockedBy`) outside any project, however many there are. Work an existing
project's goal covers joins that project instead.

## Its context in other projects

Before a project is proposed, the projects near its goal are read (`list_projects`, then each one's
description, milestones and issues), with their dates set against today's:

- **A completed project the new one reworks is its predecessor,** never a relation: the new
  project's context starts from what that one shipped and when, and from the work done in its
  area since it completed (issues outside any project included).
- **Only a project at least Planned is related** (Planned, In Progress). A Backlog project is
  neither related nor cited as shaping the plan. Its status is read at the moment of proposing,
  since it moves.

Suggest a project when the plan has **one goal** (its issues serve the same outcome, not merely
the same area) and either holds:

- **Amount:** reaching the goal takes more than a few issues, enough that they fall into stages,
  each reviewed before the next starts — milestones. A milestone is a project stage: its issues
  are reviewed together before the next stage begins. A few features toward one goal are standard
  issues, related where they touch, never a project for their number alone.
- **Complexity:** the work changes the architecture: it spans and scales to the features that
  exist or are ahead, so other features are affected by it, even when it is one feature with its
  sub-features.

The same assessment comes before every project proposed at any moment, a plan's division or
issues being moved, and is shown with the proposal: which criterion holds, and why. When neither
holds, the plan stays issues. A plan with several goals is several features, or
several projects, related where they touch. The project is created only once the user confirms the
division.

## Research its architecture

When a project is created, research bolsters its architectural decisions (the research and
engineering-research skills): each decision the plan rests on (a mechanism, a library, a store, a
protocol) is researched against primary sources before the grill settles it, and the plan cites
what the research found.

## Create it

- `save_project` with `template:` the workspace's project template (`list_templates`), `setTeams:`
  the team, `lead: "me"`, the workspace's domain label when its project labels have such a group
  (`list_project_labels`), and its milestones (`save_milestone`). Nothing of Linear's own fields is repeated in the
  description, which opens with the summary.
- Its key results are numbers it moves, never health checks.
- Its features are recorded as [issues](issue.md), each with `project` set and on its milestone.
- **Its key results are measured by work of their own.** Where the product records telemetry, one
  feature issue builds the events and measures the key results need, on the **last** milestone,
  after every feature whose events it records. Pick it as "next issue" only once those features are
  built. A tooling project has none: each issue's measurements are its own.
- A bug in a released version never joins a project on inference ([app](app.md)).

## Issues move between projects

A move is finished only when both projects read as if the issues had always been where they are
now, in the same step as the move, never handed back as open questions:

- **An overlap is folded,** one concept under one name: an issue the destination already has for
  the same thing takes the moved work as its sub-feature, or the moved issue absorbs it; never two
  parallel issues.
- **The source drops what left:** its description (every section of the project template the work
  touches), the events and projections its telemetry feature records for the moved work, and its
  relations.
- **The destination takes it:** the same sections, its telemetry feature's events and projections
  where it has one, and a milestone for the moved issues in the order they can be built. An issue
  left with no project carries its own measures.
- **What the tools cannot do is said in the same report:** an emptied milestone to delete or a
  milestone to reorder, done by the user in Linear.

## Before its first release

A project none of whose issues has been released has no improvements or bug fixes: nothing of it
has been deployed for anything to improve on or fix. More work on it is either a rework of one of
its issues or a follow-up of it. Once any of its issues is released, it is past this gate, and
from then on its issues take any type.

- **Check the gate** before recording anything for the project. Released means deployed to
  production: a deploy outside a release ships work no release lists, so work merged after the last
  release may already be live. Ask the user whether it was deployed before treating it as
  unreleased. Otherwise, an issue of it in the repository's developer changelog means it has
  released.
- **Rework of a built issue** (one Done, or merged into the project's base) is that issue's own
  work, never a new sub-feature, improvement or bug:
  1. Update its description in Linear so its scope and acceptance criteria say what it now does, as
     its own: no "replaced in", no history of how it got there, and criteria the rework supersedes
     removed.
  2. Commit the work on the project's base with `Fixes ABC-12` (decorum 5), or on the issue's branch
     while it is still open.
  3. Post a new Release note on it that describes the final behavior as the reader first meets it;
     the newest note counts.
- **New scope** that no built issue covers is a feature, or a sub-feature of the feature it
  extends, recorded as usual ([issue](issue.md)); a telemetry feature, where the product records
  telemetry, is one of these.
- **A rework already recorded as its own issue** is folded into the issue it reworked: the prior
  issue's description takes its scope and criteria as above, its Release note is rewritten, and the
  rework takes the workspace's internal label so the changelog leaves it out. Its status stays Linear's.
- **Relations set the order the changelog reads in:** `blocks` / `blockedBy` between issues, and
  milestones, decide where each issue sits in its release, so every issue that builds on another
  says so.

## Planned

A project is **Backlog** while it is still being worked through: it has no base. It is
**Planned** once it is considered planned: it then gets its base, and its status is set to
Planned. This is a question about the project, never about its issues: once a project is recorded,
ask whether it is Planned or stays in the Backlog. Making it Planned:

1. `git switch --no-track -c project/<project-slug> origin/<initiative base>` (decorum 2). If issue
   work already exists, start the base at the commit that work branched from, so no hash is
   rewritten.
2. `git push -u origin project/<project-slug>`: its upstream is its own remote branch. This is the
   one push of a base, and it carries nothing beyond the initiative's base.
3. **Its pull request, before any work.** GitHub opens none on a branch with no commit, so the
   base first gets one start commit naming no issue, pushed: the decision record the project's
   plan wrote (an ADR, where the repository keeps them; subject `docs(<scope>): <the decision>`), or with none an empty
   commit (`git commit --allow-empty`, subject `chore(<scope>): start <the project's goal>`). Then `gh pr create --draft --base <initiative base> --head
   project/<project-slug>`, titled for the project's goal, its body the project's milestones and
   issues as the [pr](pr.md) template lays them out (`Ref ABC-12` for each). It is never opened
   late, after work has landed on the base. It stays a draft until every milestone is complete; as
   milestones land, its body is kept in step.
4. `save_project` with `state: "Planned"`: the one status set here, since no branch or pull
   request moves a project to Planned.

Every issue of the project then branches from `origin/project/<project-slug>`, and its draft or
pull request targets it.

## A milestone starts

When working on a milestone, all of the milestone issues are placed in Todo, before the first one's
work starts: each gets its branch and draft pull request as [Todo](issue.md#record-a-plan) says,
from the project's base. Starting an issue then only marks its draft ready, and no issue of the
milestone starts with a commit of its own.

**Ask whether to complete it without stopping.** When starting a milestone, ask the user whether
to complete it entirely without stopping between issues. With a yes, the milestone runs to its end:

1. Each issue lands as [Land it](issue.md#land-it) says, its checks green.
2. Its pull request is merged into the project's base and its branch deleted, on the remote and
   locally: `gh pr merge <number> --merge --delete-branch`, then `git fetch --prune origin`. The
   project's base keeps its upstream, its own remote branch (`git rev-parse --abbrev-ref
   project/<project-slug>@{u}` gives `origin/project/<project-slug>`); decorum 2's "no upstream"
   is for issue branches, never the base, which is never unset.
3. The next issue starts at once, in the same turn as the merge: its branch takes the base's
   merged work first (`git merge origin/<base>` on its branch, never a rebase of its published
   commits), and its draft is marked ready. A landed issue is not a stop: the turn never ends to
   report it.
4. **The milestone's issues are all of its issues,** read from `list_issues` by milestone before
   naming the next or the last: a parent whose sub-issues all landed still lands itself, its draft
   taking the base's work and its closing commit.

5. **The user picks the board; the built UI is reviewed at the end.** An issue that changes what
   the interface shows (a surface, a screen, a control, how one looks or moves) draws its designs
   as boards, then stops for the user to choose the one that is built: which design ships is a
   decision that is the user's to make, even in a run agreed to go without stopping. Ask with the
   boards named where they can be seen and a recommendation, and build nothing of the surface
   until they answer. The boards stay as the record of the choice. Its own design check (the
   design skills' review, and screenshots of every state in every theme) runs before it lands, as
   any check does. The user reviews the built screens in the review that completes the milestone
   or whatever completion they asked for; what they change there is follow-up work.

Only urgent reasons stop it before the milestone's end: a decision that is the user's to make, a
failure whose cause is not found, or work that would reach the default branch, which is never
merged into this way. Each stop is reported with its reason. Without that yes, each issue waits for the user, who
merges it and starts the next.

## A milestone completes

When a milestone's last issue lands, work stops for a review with the user. The next milestone
starts only after it, and only when the user says so.

## The project completes

A project is complete when every one of its issues is merged into the project's base, and only
then, never after each issue or while its last pull request is open:

- **Redraw its architecture,** once the user says to: ask first (AskUserQuestion), even inside a
  completion agreed to run without stopping. Its map and its guide are drawn together, with the
  architecture skill at the level the project works at, and committed with the
  last issue's work.
- **Leave its status to Linear.** The project counts as completed once Linear shows it
  **Completed**; the next release that holds an issue then lists it. A project leaves the version
  as it is.
- **Its pull request becomes a full one:** once every milestone is complete, its body is brought
  up to date and it is marked ready (`gh pr ready <number>`).
- **Its base merges into its initiative's base** by that pull request, merged by the user.

**Project branches are only for ongoing projects.** Once a project completes, its branch is gone,
and it is never recreated or named as a target: the last issue's pull request, any follow-up and
any later work on the project start from and return to its initiative's base.
Before naming a project's base, check `git branch -r` and the project's status in Linear.
