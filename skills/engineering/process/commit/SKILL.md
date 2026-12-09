---
name: commit
description: Conventional commit format. Use when creating git commits — enforces type/scope/subject format and project-specific scopes. Issue references are optional and only ever real.
---

# Conventional Commits

## Format

```
<type>(<scope>): <subject>

[optional body]

[optional footer(s)]
```

- **Subject**: Imperative mood, lowercase, no trailing period, max 72 characters.
- **Body**: Wrap at 80 characters. Explain *why*, not *what*.
- **Footer**: Optional issue references and breaking-change notices (below).

## Types

| Type       | When to use                                      | Scope required? |
|------------|--------------------------------------------------|-----------------|
| `feat`     | New user-facing functionality                    | Yes             |
| `fix`      | Bug fix                                          | Yes             |
| `perf`     | Performance improvement (no behavior change)     | Yes             |
| `refactor` | Code restructuring (no behavior change)          | Yes             |
| `chore`    | Maintenance, deps, config, tooling               | Optional        |
| `docs`     | Documentation only                               | Optional        |
| `test`     | Adding or updating tests                         | Optional        |
| `style`    | Formatting, whitespace                           | Optional        |
| `ci`       | CI/CD pipeline changes                           | Optional        |
| `build`    | Build scripts, packaging, manifests              | Optional        |

## Scopes

A scope names where the change lives. Use the **narrowest** one that covers
the whole change: a domain over the repository when it spans one. Omit the
scope when a change spans several domains.

A scope is a word for a domain of the code or data, never a file name or a
feature. Which domain a change lives in is read from the paths it stages.

Read the scope from the repository's own rules — a contribution guide that
lists scopes, or the scopes recent commits use for paths like these.
[references/scopes.md](references/scopes.md) shows how a scope maps to the
paths it covers, with one project's table as an illustration, never the
scopes to use here.

## Issue references

**Optional, and only when real.** A repository may not use an issue
tracker. If the user asked for tracking and a real issue exists, reference it
in a footer (`Fixes PROJ-12`) — never invent an ID, and never block a commit
on a tracker that does not exist.

A tracker reads only its own keywords, in its own places. For Linear's, see
[references/linear.md](references/linear.md).

## Breaking changes

Append `!` after the scope when the change breaks callers, data, or recorded
artifacts. The subject says what breaks:

```
feat(submission)!: require root in markSubmitted to enforce readiness gates
```

## Examples

### Feature
```
feat(pipeline): gate build on unwritten project stories

Stories behind the selection are why the resume exists; compiling without
them produced resumes nobody could defend in an interview.
```

### Bug fix
```
fix(pipeline): treat absent and empty record dirs as equal fingerprints

Creating an empty accomplishments directory marked every target stale —
absent and empty carry the same information: zero records.
```

### Refactor
```
refactor(storage): drop drizzle for a plain bun:sqlite store

Every query already went through drizzle's raw client; the queries now live
with what they hold.
```

### Docs
```
docs: document the stage gates and freshness states
```

## Pre-Commit Checklist

1. Subject line is imperative, lowercase, under 72 characters.
2. Type is one of the defined types.
3. Scope matches the repository's own scope rules (or is intentionally omitted because the change spans domains).
4. `feat`/`fix`/`perf` commits explain *why* in the body.
5. Breaking changes use the `!` suffix and say what breaks in the subject.
