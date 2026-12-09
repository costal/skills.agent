# Guide layout

The guide is written in archify's explainer language (the archify skill's
`references/explainer-authoring.md`): read it before the draft. Panel titles are questions in the reader's words. A section with nothing to say says so in
one line, so the reader knows it was considered.

| Panel ID | Holds |
| -------- | ----- |
| (conclusion) | The title (`<Scope>: <level> architecture guide`), the purpose in one sentence, up to four reasons, and a link to the Linear project; `@answer scope=` names the level, the revision and the map's file |
| `map` | `@diagram architecture id=<slug>-map source=candidate.json`, `@steps` that walk its main path, a table of where the defining components meet (From, To, What passes or waits, When), and the trace (step 3.9): Outline node, On the map, Why more than one box |
| `scenarios` | One `@steps` per further scenario over the same map; a `@sequence` only where the order across three or more parts is the point (four diagrams per page at most) |
| `stores` | A table: Store, Holds (naming each declared table or binding it covers), and below it one line naming the declared tables outside this scope, Written by, Read by, Removed by, Why this store, Sealed |
| `decisions` | A table: Decision, Why, Rules out |
| `crosscutting` | Encryption and keys, persistence, errors and retries, identity |
| `deployment` | A table: Unit, Runs on, Binds |
| `failures` | A table: Trigger, Guarantee |
| `risks` | `@callout level=warning` or `open-question` per risk or planned extension, then a table "Where the code differs from the plan": Plan said, Code does, Source; one row per divergence from the outline |
| `glossary` | A table: Term, Means, Not to be confused with; collisions first |
| `code` | `@code` excerpts of the mechanisms the scenarios rely on |

- **Declare every cited file once** with `@source <id> path=... lines=a:b` and cite it in the rows
  (`[](source:<id>)`); `finalize explainer --repo-root` checks each position at the commit.
- **Name things as the map does.** A node's label links to it (`[Order API](node:<slug>-map.orderApi)`).
- **Panels are `##` headings only;** a `###` heading fails the explainer parser.
- **The map's file name** goes in the conclusion's scope and the `map` panel's first line.
- **Link every finished issue** of the project, as `[ABC-90](<its Linear URL>)`, in the rows
  that describe its work: the component it built or changed, the decision it made, the scenario
  it enables. An issue the outline drew from and no row names is a gap; an unfinished issue is
  named only in `risks`.
