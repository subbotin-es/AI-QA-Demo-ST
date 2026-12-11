# Run report — 2026-12-11, 15:04–15:26 (local)

Unattended `/demo-run`. Scope: Phase 0, six P1 sections, and the stretch goal (Async Button States), all on Chromium.

## Built

| Section | Page Object | Spec | Tests |
|---|---|---|---|
| Buttons | `pages/ButtonsSection.ts` | `tests/buttons.spec.ts` | 3 (1 smoke) |
| Forms | `pages/FormsSection.ts` (+ `data/registration.ts`) | `tests/forms.spec.ts` | 4 (1 smoke) |
| Checkboxes & Radios | `pages/CheckboxesSection.ts` | `tests/checkboxes.spec.ts` | 3 (1 smoke) |
| Dropdowns | `pages/DropdownsSection.ts` | `tests/dropdowns.spec.ts` | 3 (1 smoke) |
| Alerts & Modals | `pages/AlertsSection.ts` | `tests/alerts.spec.ts` | 4 (1 smoke, 1 `test.fail` suspected bug) |
| Dynamic Visibility | `pages/DynamicVisibilitySection.ts` | `tests/dynamic-visibility.spec.ts` | 3 (1 smoke) |
| Async Button States (stretch) | `pages/AsyncButtonsSection.ts` | `tests/async-buttons.spec.ts` | 3 (1 smoke) |
| **Total** | 7 section POs + `QALabPage` | 7 specs | **23 tests (7 smoke)** |

Also built:
- Scaffold: `playwright.config.ts`, `tools/brain.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `allurerc.mjs`, `types.ts`, `helpers/step.ts`, `helpers/meta.ts`, `fixtures/base.fixture.ts`, package.json scripts.
- Brain: `tools/brain.spec.ts` generates `docs/brain/aria/*.yml` (7 sections), `LOCATORS.md` (44 locators, all "Verified: yes") and `BEHAVIOUR.md`.

Installed versions match CLAUDE.md §6: Playwright 1.66.0, TypeScript 6.0.3, ESLint 10.16.0, typescript-eslint 8.75.0, eslint-plugin-playwright 2.12.2, allure-playwright 3.16.0, allure 3.34.1. Node 24.13.1.

## Results

| Section | typecheck | lint | test:repeat (×3) | Critic verdict(s) |
|---|---|---|---|---|
| Buttons | 0 errors | 0 | 9/9 | pass |
| Forms | 0 | 0 | 12/12 | pass |
| Checkboxes & Radios | 0 | 0 | 9/9 | pass |
| Dropdowns | 0 | 0 | 9/9 | revise → pass |
| Alerts & Modals | 0 | 0 | 12/12 (after an infra clash, see Decisions) | pass |
| Dynamic Visibility | 0 | 0 | 9/9 | revise → pass |
| Async Button States | 0 | 0 | 9/9 | pass |

Final `npm run check`: typecheck 0 errors, lint 0 problems, **23 passed** on Chromium (17.3 s). The Confirm test counts as passed because it is an expected failure (`test.fail`).
`npm run allure:generate`: report written to `allure-report/` (not opened).

Sabotage checks (by the critics): every sabotaged key expectation failed as expected. None were rejected. The Confirm test also failed with `test.fail` removed, which confirms the suspected bug is real.

Low findings applied after a "pass": unused `ButtonsSection.click` removed. Forms error class and kept values added. Option 4 not-checked added. `meta()` moved before `test.fail`, and the modal heading checked by text. Async: one named `@step` per action, enabled after reset, loading-status regex, `AsyncButtonState` aligned to `idle`. Dynamic: panel-visible gate before the counter is read. The brain generator now prints `exact: true` for checkbox locators.

## Decisions made
- `playwright.config.ts` exports `sharedUse` so `tools/brain.config.ts` reuses the same `use` block. CLAUDE.md §9 asks for "the same use block", and a named export is the simplest typed way to do it.
- The brain generator records the page's own reaction with a `MutationObserver` log and bounded `expect.poll`, never a fixed sleep. When a probe sees no change within its bound, it writes "no DOM change observed".
- Role-based queries skip hidden elements, so the brain counts modal and secret-panel locators with the modal or panel revealed. LOCATORS.md marks these "(with modal open)" or "(with panel open)". Each modal-closer probe reloads the page first, so a closer that fails cannot block the next probe. That is how the Confirm finding surfaced.
- Locators use ids where the brain shows no role or accessible name: `#reg-feedback`, `#alert-*`, `#test-modal`, `#close-modal`, `#secret-panel`, `#secret-text`, `#secret-counter`, `#async-status`. Async buttons also use ids, because their text changes during the cycle. Each id is scoped to the section root.
- `tools/brain.spec.ts` has a file-level `eslint-disable` for `no-conditional-in-test` and `expect-expect`. It is a discovery script that branches on what it sees and records it; it does not assert.
- I added `data/registration.ts` for synthetic form data (CLAUDE.md §8 allows `data/`) and added `data/**/*` to `tsconfig.json`'s `include`.
- I removed one locator I had made up: `option:checked` in the dropdowns spec is not in LOCATORS.md. It was replaced by a typed reader `DropdownsSection.selectedCountry()`, which reads `selectedOptions` from the verified combobox.
- The `test-critic` subagent type was not registered in this session, because the session started in the parent folder. Each review therefore ran as a general-purpose agent following `.claude/agents/test-critic.md` word for word.
- Critics ran in the background while the next section was built. Each used its own sabotage file, `tests/zz-sabotage-<section>.spec.ts`, and later each also used its own `--output` folder. All copies were deleted, and `tests/` holds only the 7 specs.
- One alerts `test:repeat` failed with `ENOENT` on trace files: a parallel critic run cleared the shared `test-results/` folder mid-run. This was an infrastructure clash, not a product failure. From then on my runs used `--output=test-results-main`, ignored through the new `test-results-*/` line in `.gitignore`, and the rerun was green 3/3.
- Alerts "Cancel and ×" stays one test rather than two, to keep within the 2–4 tests per section.
- CLAUDE.md §1 says "Option 1–4 (3 pre-checked, 4 disabled)". The brain shows only **Option 3** checked, Option 4 disabled, and radio **"No"** pre-selected. The tests follow the brain.

## Open questions
- **Are the hooks active?** `.claude/settings.json` hooks (guard-code, lint-file, typecheck-on-stop) never fired visibly in this session, probably because Claude Code was started in the parent folder, `Qa-lab Demo of AI approach/`. The code was kept compliant by hand and by `tsc`/ESLint. Before the lecture, start `claude` inside `AI-QA-Demo-ST/` (see the CLAUDE.md §17 checklist).
- **Should Escape close the modal?** The brain shows it does not. I wrote no test, because the page gives no sign that it should.
- **Primary, Secondary, Success and Danger buttons cause no DOM change, dialog or navigation when clicked.** Is that intended (static demo buttons), or is a click effect missing? The tests cover only their enabled state and accessible names.
- **Are the async status texts fixed?** They contain fixed durations ("after 1500ms", "after 2000ms — HTTP 500"), and the tests assert them exactly as the brain recorded. If the durations are meant to vary, these assertions need a pattern instead.
- **Is the counter meant to persist?** The brain line "(counter persists or resets)" is wording from the generator. The observed value shows the counter **persists** across uncheck and re-check. The generator should state the observation instead of both options.

## Suspected bugs
- **Alerts & Modals: Confirm does not close the modal.** Evidence in `docs/brain/BEHAVIOUR.md`: `click "Confirm" → modal visible=true; no DOM change observed`, while Cancel and × set `#test-modal` to `display: none`. The test `closes the modal with Confirm` keeps its expectation (`toBeHidden`) and is marked `test.fail()`. The critic's sabotage run, with `test.fail` removed, failed and confirmed the behaviour. When the bug is fixed, this test will report "unexpected pass", which is the signal to remove `test.fail`.

## Timing

| Phase | Wall-clock | Minutes |
|---|---|---|
| Scaffold (install, configs, helpers, commit) | 15:04 – 15:07 | 3 |
| Brain (2 generator iterations, 3 brain runs, commit) | 15:07 – 15:11 | 4 |
| Base page + Buttons | 15:11 – 15:13 | 2 |
| Forms | 15:12 – 15:15 | 3 |
| Checkboxes & Radios | 15:14 – 15:18 | 4 |
| Dropdowns (2 critic rounds) | 15:14 – 15:22 | 8 |
| Alerts & Modals | 15:14 – 15:20 | 6 |
| Dynamic Visibility (2 critic rounds) | 15:14 – 15:23 | 9 |
| Async Button States (stretch) | 15:20 – 15:23 | 3 |
| Final checks + Allure + brain refresh | 15:23 – 15:25 | 2 |
| Report | 15:25 – 15:26 | 1 |
| **Total** | **15:04 – 15:26** | **≈ 22** |

Section phases overlap because each critic review ran in the background while the next section was built. The stretch goal started at minute 16, under the 30-minute limit.

## Not done
- P2/P3 sections (Inputs, Tables, Links, Images, IFrame, Drag & Drop, Slider, Text Area) are outside the demo scope; that is Phase 2.
- Cross-browser: checked locally after the run (see the CI line below); engine-specific skips were not needed.
- CI was added after the run, on request: `.github/workflows/ci.yml` (CLAUDE.md §16). Firefox and WebKit were checked locally first: 46/46 plus the expected Confirm failure. The Pages deploy job is gated on the repository variable `PAGES_ENABLED=true`, because Pages is not enabled on the repo yet.
- Nothing was pushed, and no report was opened.
