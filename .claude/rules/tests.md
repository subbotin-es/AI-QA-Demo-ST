---
paths:
  - "tests/**/*.ts"
---
# Spec rules (loaded when a file in tests/ is read or edited)

- Import `test`, `expect` from `../fixtures/base.fixture` only. No navigation or `beforeEach` setup in specs.
- One spec file per section; `test.describe('<Section name>')`.
- Title states the behaviour: "reveals the panel after consent", not "click checkbox".
- First line of every test: `await meta({ feature, story, severity })` from `helpers/meta.ts`.
- Tags: exactly one of `@smoke` / `@regression`, plus `@<anchor>`. At least one `@smoke` per section.
- Assert outcomes recorded in `docs/brain/BEHAVIOUR.md` or visible in the aria snapshot. Existence alone is not an outcome.
- Several fields in one state → `expect.soft`. Timing-dependent sequences → `expect.poll` or web-first assertions.
- Read starting values (counters, selections) before acting; never assume them.
- Synthetic data only: `example.com` emails, `+10000000000`-style phones.
- If the page contradicts the visible intent: keep the expectation, wrap with `test.fail()` and a `// SUSPECTED BUG:` note, report it.
