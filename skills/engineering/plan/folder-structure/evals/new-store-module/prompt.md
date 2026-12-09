---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Our core package's storage domain looks like this:

packages/core/src/storage/
  store.ts          opens the SQLite store
  migrations/       0001_baseline.ts, 0002_jobs.ts
  events.ts         the lifecycle history's append-only event streams
  records.ts        file and record-set observations for the history
  content.ts        content-addressed text for the history
  legacy.ts         what the earlier lifecycle recorded
  applications.ts   job applications and their funnel rows
  sources.ts        registered sources and their synced commits and issues
  discovery.ts      target discovery sessions
  jobs.ts           background jobs and their output lines
  queue.ts          the capture queue's last measurement (one row)
  graph.ts          the graph store, queried as nodes and edges
  files.ts          the repository's files as the pipeline reads them

I need to add a module that stores recruiter contacts (one row per contact, with notes). Where does it go and what's it called? If anything around it should move in the same change, say what. Don't change any files: write the proposed tree and reasons to answer.md.
