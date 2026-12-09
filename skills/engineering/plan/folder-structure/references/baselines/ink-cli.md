# Baseline: Ink CLI

Ink renders the components passed to it; it does not discover widgets by directory name.
These templates, libraries and applications illustrate different scopes for UI code.

| Source | Layout |
| ------ | ------ |
| [create-ink-app](https://github.com/vadimdemedes/create-ink-app/tree/main/templates/ts) | flat `source/app.tsx` and `source/cli.tsx`; grow from there |
| [Ink](https://github.com/vadimdemedes/ink/tree/master/src) | `src/components/` and `src/hooks/` |
| [@inkjs/ui](https://github.com/vadimdemedes/ink-ui/tree/main/source/components) | `components/<widget>/`, each widget's component beside its state hook |
| [Gemini CLI](https://github.com/google-gemini/gemini-cli/tree/main/packages/cli/src) | `src/commands/`; `src/ui/` holding `components/` (split into `shared/` for reusable widgets, `views/` for whole listings, `messages/` for one output kind each), plus `hooks/`, `contexts/` and `layouts/` |
| [Shopify cli-kit](https://github.com/Shopify/cli/tree/main/packages/cli-kit/src/private/node/ui) | `ui/components/` (flat: prompts, inputs, banners, tables), `ui/hooks/` and `ui/contexts/` |

A widget and its private state hook can stay together, as in @inkjs/ui. A component
rendered by several commands might belong with the CLI's shared controls. A question
interface imported by commands that don't render anything serves a different role:
its callers need not depend on the Ink adapter. The imports distinguish these cases
even if the project calls all three “prompts.”
