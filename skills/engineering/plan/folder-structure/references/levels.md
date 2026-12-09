# Reading the levels within a workspace

The workspace is the boundary: one or more project folders — the scope of the current work. Work inside it. Start at the proposed parent and read outward, but stop at the workspace's edge; the rest of the repository is out of scope for placing an item.

Within the workspace, read until you can explain both what neighboring entries have in common and what distinguishes one from another. A project guide or architecture decision can explain a boundary that names alone wouldn't reveal.

For example, a workspace might be one `web/` folder, or a frontend folder and a backend folder together. Within `web/`, `src/` might hold the application code and `src/orders/` might own one feature. Verify those readings against build configuration and consumers. They describe this workspace; they aren't levels every project has. A flat workspace might have no meaningful subdivision at all.

Depth doesn't by itself imply ownership or visibility. A deeply nested document can have a public URL; a file at a project folder's root may be private input to one tool. Check what reads it.