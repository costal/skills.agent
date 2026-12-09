# Design principles for folder structure

These principles rank one placement or name against another. Use them when several references fit, or when two
rules pull different ways.

| Principle | What it says | What it decides | Source |
| --------- | ------------ | --------------- | ------ |
| Consistency | Choose one organizing strategy and be consistent across the project. | The project's established strategy beats a locally better one: a new module follows the strategy the code already uses. | [Next.js, project structure](https://nextjs.org/docs/app/getting-started/project-structure) |
| Colocation | Keep files that change together close to each other. | Within the strategy, a module sits with what changes with it, and a single-consumer module sits with its consumer. | [React, file structure](https://legacy.reactjs.org/docs/faq-structure.html); [Kent C. Dodds, "Colocation"](https://kentcdodds.com/blog/colocation) |
| Cohesion in the domain's language | Choose modules that tell the story of the system and hold a cohesive set of concepts. Name them in the ubiquitous language. | A folder holds one kind; a domain folder is named for what it does, not for how it is built. | Evans, *DDD Reference*, "Modules" |
| Scope over technical type | Group by scope (domain, feature) at the top, and by type only inside a scope. | `orders/`, `payments/` over `services/`, `models/`; `components/` inside an app's UI, not as a repository-wide bucket. | [Nx, project dependency rules](https://nx.dev/concepts/decisions/project-dependency-rules); React, file structure |
| Intent at the top | A system's top-level structure should state what it does, not which framework built it. | Top-level names say the product's parts, not technologies. | [Robert C. Martin, "Screaming Architecture"](https://blog.cleancoder.com/uncle-bob/2011/09/30/Screaming-Architecture.html) |
| Shallow nesting | Avoid more than three or four nested folders. | Between two placements that are otherwise equal, the shallower one wins. Don't add a folder level for one file. | React, file structure |
| One-way flow | Code flows from shared code to features to the app, and dependencies point inward. | A placement that would make shared code import a feature is wrong, however tidy it looks. | [bulletproof-react](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md); [Martin, the Dependency Rule](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) |

## Order when they conflict

1. **One-way flow** is never traded away.
2. **Consistency:** follow the organizing strategy the project already uses, whether it groups by feature, by type
   or by route. A new module follows that strategy, even when another would suit it alone.
3. **Cohesion:** a folder of one kind takes only modules of that kind, however close a module of another kind sits
   to its consumer. Two examples of what not to do: a data-access function in `components/`, or a hook in
   `repositories/`.
4. **Colocation**, inside the folder of the module's kind: a single-consumer module goes in the subfolder nearest its
   consumer within that kind's folder.
5. **Scope over type** and **shallow nesting** break any remaining tie.

Changing the project's strategy is itself a structural change: it goes in a plan, never into a change that adds one
module.
