# BDD Tests (user flows)

**A BDD scenario shows that a user's flow of behavior, from start to finish, ends correctly.** It is not integration testing, and every scenario adds time to every run, so each flow is walked once, in one scenario. Scenarios are written in plain language (Gherkin, through a runner such as playwright-bdd or Cucumber) and executed against the **real running app**: a production build served as it is in production, or the built desktop app. Network is controlled at the edge (the browser driver's route fulfilment, or msw), never by reaching into app internals.

## Scenario style

```gherkin
Feature: Translation
  Scenario: translate a selection
    Given the editor is open
    When I type "the cat sat"
    And I select "the cat sat" and translate to Spanish
    Then the translation panel shows "el gato se sentó"
```

Step definitions:

- Drive the UI through **accessible locators** (`getByRole`/`getByLabel`), same discipline as component tests.
- Control the network at the boundary (route fulfilment / msw) — do **not** stub app modules or reach into the store.
- Assert **observable** outcomes (visible text, roles, panel content), not internal state.
- Keep steps thin; push reusable interactions into fixtures.
- **Scenarios share nothing.** Each parallel worker works in data of its own (its own account, its own rows), so no scenario reads another's; a scenario that signs in makes an account of its own.
- **Leave the runner's timeout alone.** A scenario that needs more time than the repository allows is a defect to trace, never a longer timeout.

## When a BDD scenario fails

1. App actually running (the runner's web server / app launch)? Network control applied?
2. Scenario wording matches the real UX? Locator resolves the intended element?
3. Still failing against the real app → **code-etiquette** (most journey bugs touch a critical path → list + defer).
