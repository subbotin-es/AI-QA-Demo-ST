---
name: triage-failure
description: Diagnose a red or flaky Playwright test — classify the failure and name the root cause before proposing any fix. Use when a test fails or passes only on retry.
---

# /triage-failure <test>

Root cause first, fix second. A fix without a named cause is refused.

1. Re-run the single test on Chromium with `--repeat-each=3` and `--trace=on`. Read the error, the trace's action log and the DOM snapshot at the failing step (`npx playwright show-trace` is for humans; read `test-results/` files instead).
2. Classify:
   - **Locator drift** — element renamed or moved → `/build-brain`, update the Page Object from LOCATORS.md.
   - **Timing** — asserting before the state settles → web-first assertion or `expect.poll`. Never a sleep, never a bigger global timeout.
   - **Test logic** — wrong assumption (e.g. counter not starting at 0) → fix the test, explain the assumption.
   - **Product behaviour** — page contradicts its visible intent → keep the expectation, `test.fail()` + `// SUSPECTED BUG:` note, report it.
   - **Environment** — network, site down → report; do not touch the test.
3. Write the cause, evidence and fix in `docs/RUN_REPORT.md` (or the PR description).
