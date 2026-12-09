# Baseline: Next.js

Source: https://nextjs.org/docs/app/getting-started/project-structure

## The framework's names

These have meaning to Next.js itself:
- **`app/`:** the App Router. Folders define route segments. `page` exposes a page and `route`
  exposes a request handler. `layout`, `loading`, `error` and `not-found` provide UI for a
  segment; they do not expose an endpoint by themselves.
- **`pages/`:** the Pages Router. Here, page files are discovered by path, so the App Router's
  rules for colocating ordinary modules do not carry over.
- **`public/`:** static assets.
- **`src/`:** optional; it holds `app/` or `pages/`.
- **`_folder` inside `app/`:** explicitly excludes the folder and its descendants from routing.
- **`(group)` inside `app/`:** a route group, which organizes routes without changing the URL.

## The project's names

Next.js calls itself "unopinionated" about everything else. Its `components/` and `lib/` are "generalized
placeholders": other folders such as `ui`, `utils`, `hooks` and `styles` are equally fine.

The docs illustrate several strategies:
- project files outside `app/`;
- top-level folders inside `app/`;
- files split by feature or route, colocated with the segment that uses them.

For example, `app/bookings/page.tsx` can import `./BookingCalendar.tsx`: the calendar does
not create a route and needs no underscore prefix. An app can keep shared controls outside
`app/` while colocating such route-specific components. If comparable routes use a feature
directory outside `app/`, that is also a useful precedent.
