# Weighing plausible placements

First rule out choices that break a required path, ownership boundary, or consumer relationship. Among the remaining options, use these questions to make a decision and explain it with local evidence.

| Question | Why it matters |
| --- | --- |
| Where would someone working on this feature, audience or workflow look? | Consistency matters at the scope where people navigate. [Next.js](https://nextjs.org/docs/app/getting-started/project-structure) illustrates multiple viable strategies even within one framework. |
| What is maintained, moved, or consumed as a unit? | [Colocation](https://kentcdodds.com/blog/colocation) can favor keeping unlike file types together. Shared material might instead have a distinct owner. |
| What concept does the directory name express? | A cohesive module can use the domain's own vocabulary (Evans, *DDD Reference*, “Modules”). A technical role can be equally useful when that is how readers find things here. |
| Would the placement change which parts depend on each other? | A folder can make a boundary visible, but actual dependencies determine whether it holds. See [the Dependency Rule](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) for one architectural example. |
| Does another level earn its keep? | A flat directory is cheap to scan while small. A subdivision is useful when it reveals a distinction readers need or a consumer requires. |

When evidence conflicts, identify which source describes a requirement and which merely suggests a convention. An unusual location shared by every tool-discovered entry may be deliberate; an isolated misplaced file shouldn't establish a new convention. Prefer a reversible decision when evidence is thin, and identify what new fact would change it.
