---
name: Folder Structure
description: Decide where a file or folder goes and what it is called. Load it before creating, moving, renaming or splitting any file or folder; before proposing a layout in a plan; and when reviewing a tree an agent produced. Load it even when the request only says "add a hook", "split this module", "pull the interface out", "break this import cycle", "where should this live" or "what should this folder be called".
---

# Folder structure

Place every module (a file or a folder) by its **kind**, under the name its workspace's **baseline** uses, at the **lowest level** that serves its consumers.

## Rules

1. Every workspace follows a baseline structure, such as a Next.js app, an Ink CLI or an Effect service. Find it before changing anything, using [references/baselines.md](references/baselines.md). The baseline's own kinds and names come first; rule 6 still decides the level.
2. Where the baseline is silent, take the kind from [references/standard-kinds.md](references/standard-kinds.md). A kind fits only when both its contents and its placement match the source. When several fit, or two rules pull different ways, rank them by [references/principles.md](references/principles.md). Decide; don't hand the choice back. If none fits, the kind is coined, and the change says why.
3. Several loose modules of one kind become one folder, named for the kind. This holds for files and folders alike, at every level. See [references/kinds.md](references/kinds.md).
4. A loose module of its own kind is a starting point. It becomes a folder when a second of its kind arrives.
5. A new module joins the folder of its kind. A level's root is never its default home.
6. A module sits at the lowest level that serves all its consumers, and dependencies point one way. See [references/placement.md](references/placement.md).
7. A name never restates its folder. Components and hooks are named after their export; every other module is named for what it holds. See [references/naming.md](references/naming.md).

Code that departs from its baseline or breaks these rules is a debt, fixed in the change that touches it.

## Procedure

1. **Baseline:** identify the workspace's baseline from its manifest, config and tree (rule 1). Say which baseline you found.
2. **Level:** find the workspace and the domain, using [references/levels.md](references/levels.md) and the project's own architecture doc.
3. **Kind:** take it from the baseline, or from the standard kinds (rule 2).
4. **Home:** place it by rules 3–5.
5. **Placement and dependencies:** check rule 6.
6. **Name:** check rule 7.
7. **Report:** list the baseline you found and each module added or moved, with its kind and the reason for its place.
8. **Check:** run the project's lint, typecheck and boundary checks. Kinds and names are left to review.
