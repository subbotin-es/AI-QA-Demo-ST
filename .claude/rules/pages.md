---
paths:
  - "pages/**/*.ts"
---
# Page Object rules (loaded when a file in pages/ is read or edited)

- Start with `readonly root = page.locator('#<anchor>')`; build every other locator from `this.root`.
- Take locators only from `docs/brain/LOCATORS.md`. Missing → run `/build-brain`; never guess.
- Order of preference: `getByRole` → `getByLabel` → `getByPlaceholder` → `getByText` → CSS scoped to root.
- No `.first()` / `.nth()` to silence strict mode. Narrow the scope instead.
- Every public action is `async`, returns `Promise<…>`, and has `@step('…')` from `helpers/step.ts`.
- Return `void`, a `Locator`, or a typed value read from the page (`Promise<number>` for a counter). Never a pass/fail boolean.
- No `expect` in this folder. The guard-code hook blocks it.
