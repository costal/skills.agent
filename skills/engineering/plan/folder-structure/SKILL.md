---
name: folder-structure
description: Interpret, plan, or review any directory tree, including source code, content, data, and mixed workspaces. Use before creating, moving, renaming, or splitting files and folders; when reviewing a proposed tree; and for implicit placement decisions like "add a hook", "break this import cycle", "organize these assets", or "where should this live?"
---

# Folder structure

Work out what belongs together **here**. An item's kind is its role: what it contains, who uses it, and for what. Knowing that two items are the same kind helps you compare them; it doesn't establish that their paths should share a parent.

1. **Read the affected part of the tree.** Start with the item, its nearest comparable siblings, and their consumers. Look for the distinction the parent makes: siblings might represent features, audiences, stages of work, technical roles, or something specific to this project. A child may organize by a different distinction. See [levels](references/levels.md) and [kinds](references/kinds.md) if the pattern is unclear.
2. **Identify what depends on the path.** Check applicable project instructions, discovery rules, build or publishing configuration, public imports, links and other readers. A path a tool consumes has different weight from a path its starter template happens to generate. A manifest can identify a tool; it does not establish the whole tree's layout. The [baseline references](references/baselines.md) can help interpret a tool you actually find.
3. **Choose the smallest coherent placement.** Respect working path contracts and ownership boundaries. Within them, follow the local strategy that accounts for comparable items. For example, an illustration might belong to a chapter that ships as a unit, or to a shared collection indexed by an asset tool. Check who owns it and how each consumer reaches it. See [placement](references/placement.md).
4. **Name it so the next reader can find it.** Use the vocabulary and naming pattern of its peers. Where local evidence leaves a real choice, the [sourced examples](references/standard-kinds.md) suggest names and arrangements; borrow one if its **purpose and context** fit. An established local term needs no external precedent. See [naming](references/naming.md).
5. **Check the result against the task.** For a proposal, give the path (or relevant tree), the local evidence for it, and any reference or discovery rule a move would affect. For an edit, update affected consumers and run the relevant available checks. For a review, distinguish a concrete failure from an optional improvement; a sound tree can stay as it is.

If the tree is new, sparse, or inconsistent, say what you can infer and choose a simple, reversible arrangement from the intended use. Add a grouping or propose a move when it solves an identifiable problem, such as ambiguous ownership, broken discovery, or a dependency cycle. A difference from a familiar example is not itself a defect. Use the [design principles](references/principles.md) to weigh tradeoffs when more than one answer fits.
