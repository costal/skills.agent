# Baseline: oclif CLI

Sources: https://oclif.io/docs/topics, https://oclif.io/docs/hooks, https://oclif.io/docs/generator_commands

| Example | When the path matters |
| ------- | --------------------- |
| `bin/` | The [template](https://github.com/oclif/hello-world) puts launchers here. The package's `bin` entry determines which file users execute. |
| `src/commands/<topic>/<command>.ts` | With file-based command discovery, paths under the configured commands directory determine command IDs. Moving a source file can change the public command after build. The docs recommend shallow topics for usability. |
| `src/hooks/<event>/` | The generator groups hooks by event. The registration under `oclif.hooks` tells the CLI which module to run. |
| `test/` | Mirroring `src/` is a template choice; check the local test runner's discovery rules. |

Other CLIs also group commands: gh uses `pkg/cmd`; Shopify CLI, Gemini CLI and Vercel CLI
have command directories. Shopify separates command logic (`services/`) from question
sequences (`prompts/`). These trees illustrate roles; they do not establish oclif discovery.
