# Naming files and folders

1. Check whether the name is consumed literally or by a pattern. Preserve required route filenames, import paths, migration ordering, publishing slugs, and similar contracts unless changing the contract is part of the task.
2. Compare peers in the same role and scope. Follow their vocabulary, case, extensions, numbering and singular/plural form where those conventions are coherent. A component named for its export or a test named for its subject can be easier to find; a different language or runner may call for another convention.
3. Read the full path and consider how people see the name outside that path (in imports, logs, links or search results). Drop repetition that adds no information. Keep it when a tool requires it or when it makes the item identifiable on its own.

For example, `billing/invoice-report.ts` can be clearer than `billing/billingInvoiceReport.ts`. That comparison doesn't justify renaming a public file, or replacing a repeated name with an index that neighboring packages don't use.
