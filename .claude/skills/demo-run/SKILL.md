---
name: demo-run
description: Live-lecture build of the QA Lab framework — Phase 0, Page Objects and specs for six sections, unattended, with a run report. Started by a human only.
disable-model-invocation: true
---

# /demo-run — unattended build for the live lecture

You are running **unattended** while a lecture is going on. Nobody will answer questions. When a decision is needed, take the most reasonable option, record it in `docs/RUN_REPORT.md` under "Decisions made", and keep going.

Read `CLAUDE.md` fully first. Its absolute rules apply to every step.

## Timebox
- Run `date` now and write the start time at the top of `docs/RUN_REPORT.md`.
- Before starting each new section, run `date`. After **35 minutes**, start nothing new: finish the current section, run the checks, write the report, stop.

## Steps (in this order)

1. **Scaffold** — if missing: `npm init -y`, install the packages from CLAUDE.md §6, `npx playwright install chromium`. Create `playwright.config.ts`, `tools/brain.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `allurerc.mjs`, `.gitignore`, `.env.example`, `types.ts`, `helpers/step.ts`, `helpers/meta.ts`, the package.json scripts. `git init` if there is no repository. Commit: `chore: scaffold Playwright + TS + Allure`.
2. **Brain** — follow `/build-brain` for: Buttons, Forms, Checkboxes & Radios, Dropdowns, Alerts & Modals, Dynamic Visibility. Commit: `docs(brain): discover six sections`.
3. **Base page** — `pages/QALabPage.ts` with `open()` (relative path `/QA-Lab/qa-lab.html`) and `section(anchor)`. Fixture skeleton in `fixtures/base.fixture.ts`.
4. **Per section, one at a time** (Buttons → Forms → Checkboxes → Dropdowns → Alerts & Modals → Dynamic Visibility):
   a. `/page-object` for the section; add its fixture.
   b. `/section-tests` for the section: 2–4 tests, at least one `@smoke`.
   c. `npm run typecheck`, `npm run lint`, `npm run test:repeat -- tests/<section>.spec.ts`.
   d. Use the `test-critic` subagent on the spec. Apply "revise" at most twice; on "reject", record why and move on.
   e. Commit: `test(<section>): <behaviours covered>`.
5. **Stretch** — only if fewer than 30 minutes have passed: Async Button States, same loop.
6. **Final checks** — `npm run check` (typecheck + lint + Chromium run). Then `npm run allure:generate`. Do not open any report.
7. **Report** — complete `docs/RUN_REPORT.md` in the format from CLAUDE.md §17, including minutes per phase and the total. Commit: `docs: run report`.

## Never during this run
- Ask a question, open a browser UI, start a report server, push, or edit `.claude/` or `CLAUDE.md`.
- Raise timeouts to make a test pass, or change an expectation without new evidence from the brain.
