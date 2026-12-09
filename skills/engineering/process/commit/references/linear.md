# Linear magic words

Linear links git work to an issue when a commit or a pull request names the issue with a **magic
word**. Linear's [GitHub integration](https://linear.app/docs/github-integration) docs decide how
they work; this is the quick reference.

## Closing keywords

They work in commit messages, pull request titles and pull request descriptions, and move the
issue to Done when the change merges:

`Fixes ABC-12` | `Closes ABC-12` | `Resolves ABC-12`

## Non-closing keywords

They work in **pull request descriptions only**. In a commit message or a pull request title they do
nothing:

`Ref ABC-12` | `Part of ABC-12` | `Contributes to ABC-12`

## Footers

| Footer | When to use | Linear effect |
| ------ | ----------- | ------------- |
| `Fixes ABC-12` | This commit completes the issue | Closes the issue on merge |
| `Fixes ABC-12` | A follow-up committed on the base after the issue's pull request merged | Links the commit; the issue is already done |
| `Ref ABC-12` | Work is associated with the issue | Link only (in the pull request description) |

**No colon after the keyword.** `Fixes: ABC-12` breaks Linear's detection.

A commit that names an issue moves it to In Progress, so a commit made before the issue's work
starts names no issue at all.
