# Baseline: Next.js

Source: https://nextjs.org/docs/app/getting-started/project-structure

## The framework's names

These have meaning to Next.js itself:
- **`app/`:** the App Router. Folders are route segments; special files (`page`, `layout`, `loading`, `error`,
  `not-found`, `route`) make a segment public.
- **`pages/`:** the Pages Router.
- **`public/`:** static assets.
- **`src/`:** optional; it holds `app/` or `pages/`.
- **`_folder`:** a private folder, never routed.
- **`(group)`:** a route group, which organizes routes without changing the URL.

## The project's names

Next.js calls itself "unopinionated" about everything else. Its `components/` and `lib/` are "generalized
placeholders": other folders such as `ui`, `utils`, `hooks` and `styles` are equally fine.

It accepts three strategies:
- project files outside `app/`;
- top-level folders inside `app/`;
- files split by feature or route, colocated with the segment that uses them.

## Applying it

- Keep to the framework's names exactly as listed above.
- Follow the strategy the app already uses, and never mix in another (principles.md, consistency). If the app keeps project files outside `app/`, a module that only one route uses still goes outside it, e.g. in a feature subfolder of `components/`.
- Colocated code that must not become a route goes in a `_private` folder.
- For the project's own folders (`components/`, `hooks/`, `lib/`, features), take kinds from standard-kinds.md,
  section 4.
