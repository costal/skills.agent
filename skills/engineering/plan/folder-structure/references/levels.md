# Reading the levels that exist

Start at the proposed parent and read outward until you can explain both what neighboring entries have in common and what distinguishes one from another. A project guide or architecture decision can explain a boundary that names alone wouldn't reveal.

For example, in `apps/web/src/orders/`, `apps/` might group deployables, `web/` might be a build unit, and `orders/` might own one feature. Verify those readings against build configuration and consumers. They describe this path; they aren't levels another project is missing. A flat tool might have no meaningful subdivision at all.

Depth doesn't by itself imply ownership or visibility. A deeply nested document can have a public URL; a file at the root may be private input to one tool. Check what reads it.
