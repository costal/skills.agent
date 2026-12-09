# Baseline: Ink CLI

Ink itself prescribes nothing for an app beyond its own source tree. The established Ink CLIs below form the
baseline.

| Source | Layout |
| ------ | ------ |
| [create-ink-app](https://github.com/vadimdemedes/create-ink-app/tree/main/templates/ts) | flat `source/app.tsx` and `source/cli.tsx`; grow from there |
| [Ink](https://github.com/vadimdemedes/ink/tree/master/src) | `src/components/` and `src/hooks/` |
| [@inkjs/ui](https://github.com/vadimdemedes/ink-ui/tree/main/source/components) | `components/<widget>/`, each widget's component beside its state hook |
| [Gemini CLI](https://github.com/google-gemini/gemini-cli/tree/main/packages/cli/src) | `src/commands/`; `src/ui/` holding `components/` (split into `shared/` for reusable widgets, `views/` for whole listings, `messages/` for one output kind each), plus `hooks/`, `contexts/` and `layouts/` |
| [Shopify cli-kit](https://github.com/Shopify/cli/tree/main/packages/cli-kit/src/private/node/ui) | `ui/components/` (flat: prompts, inputs, banners, tables), `ui/hooks/` and `ui/contexts/` |

## Applying it

- **Components:** shared UI components live under one `components/` root, never as sibling top-level folders.
  A component only one module uses stays with that module: for example, an adapter's widgets sit in the
  adapter's folder, just as @inkjs/ui keeps each widget's parts in that widget's folder.
- **Layers inside `components/`:** use Gemini CLI's names as one set:
  - `shared/` for the reusable parts;
  - `views/` for whole listings or screens.

  Don't take `views/` from Gemini and give it another meaning.
- **Primitives below `shared/`:** if the project needs that layer, `ui/` is bulletproof-react's name for it
  (standard-kinds.md, section 4).
- **Hooks and contexts** sit beside `components/`.
- **The command line** follows its own baseline (oclif.md, or effect.md for `effect/cli`).
