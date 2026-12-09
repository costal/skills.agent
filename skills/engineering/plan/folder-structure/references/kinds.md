# Sorting modules by kind

A reader finds code by asking "what kind of thing is this, and where do things of that kind live?".

## Loose collections

Several loose modules of one kind at a level form an uncategorized collection. The reader has to scan the level
instead of navigating it.

**Example:** four modules at a data layer's top that each store one aggregate belong in one folder,
`repositories/`.

A module gains a second of its kind in moments like these:
- an adapter is added beside its port;
- a module is split off to break an import cycle;
- a hook is added beside its component.

At that moment, both go into a folder named for the kind.

**The commonest slip:** a file is split to break an import cycle, and the new file is left loose at the level's
root. The split-off file is the same kind as the file it came from, so it belongs in that kind's folder.

## Starting points

A level may hold one module of each of several kinds, for example the entry, the composition root and a registry.
Each one stays loose until a second of its kind arrives.

**Example:** when a port gains a second adapter, the port and both adapters become one folder named for the port, holding the port as its index and one module or folder per adapter.

## Telling kinds apart

- Kinds are told apart by what modules **are**, not by what they touch.
  - Functions that ask a question through a port are question kinds, even though they handle input.
  - Input widgets are UI components.
- A module that keeps a single value, or a store queried as a graph, is not a repository, even when it sits
  beside repositories.
