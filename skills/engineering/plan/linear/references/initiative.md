# Initiative

A mission inside the app that its projects serve: a business goal such as leaving beta. An
initiative is an **SDLC environment** (main, development, staging), and its base is that
environment's branch. Until the user creates another, the default branch is the only environment
branch, and every project's base is created from it. Everything in the core's decorum applies; this
file adds what is the initiative's own.

- **An environment branch exists only once the user creates it.** Never name one in advance,
  derive one from an example, or create one: the user decides an environment and its branch.
- **Its projects** are created from its base (decorum 2), and their pull requests target it.
- **Whether initiatives exist is read from Linear** (`list_initiatives`). With none, projects sit
  directly in the app.
- **When it completes,** leave its status to Linear: once Linear shows it **Completed**, the next
  release that holds an issue moves the minor version, once. The major moves only by hand
  ([app](app.md)).
