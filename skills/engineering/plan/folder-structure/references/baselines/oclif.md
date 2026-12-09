# Baseline: oclif CLI

Sources: https://oclif.io/docs/topics, https://oclif.io/docs/hooks, https://oclif.io/docs/generator_commands

| Folder | Holds |
| ------ | ----- |
| `bin/` | `run.js` and `dev.js`, the executables |
| `src/commands/<topic>/<command>.ts` | one file per command. Topics are subfolders, and oclif advises going no deeper than one or two levels. |
| `src/hooks/<event>/` | lifecycle hooks, registered under `oclif.hooks` in `package.json` |
| `test/` | tests mirroring `src/` |

The same `commands/` shape appears in gh (`pkg/cmd`), Shopify CLI, Gemini CLI and Vercel CLI. Shopify adds
`services/` for command logic and `prompts/` for question sequences.
