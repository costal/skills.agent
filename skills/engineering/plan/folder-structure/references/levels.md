# Reading the levels within a workspace

The workspace is the boundary: the primary source folder or folders — `src/`, or `apps/` and `packages/`, or `cmd/` in Go — where the code lives. Work inside it. Start at the proposed parent and read outward, but stop at the workspace's edge; the rest of the repository is out of scope for placing an item.

Within the workspace, read until you can explain both what neighboring entries have in common and what distinguishes one from another. A project guide or architecture decision can explain a boundary that names alone wouldn't reveal.

For example, in a `src/` workspace, `src/orders/` might own one feature; in a workspaces monorepo, `packages/billing/` is one source package among several. Verify these readings against build configuration and consumers — they describe this workspace, not a level every project has. A flat workspace might have no meaningful subdivision at all.

Depth doesn't by itself imply ownership or visibility. A deeply nested module can be the public entry, and a file at the top of a source folder may be private to one tool. Check what reads it.