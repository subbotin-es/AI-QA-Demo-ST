---
name: build-brain
description: Discover the live QA Lab page and regenerate docs/brain/ (aria snapshots, verified locators, observed behaviour). Use before writing or fixing any Page Object, and whenever a locator is not found.
---

# /build-brain — knowledge from the live page, never from memory

Output lives in `docs/brain/` and is **generated**. Do not hand-edit it; change the generator and re-run.

1. Ensure `tools/brain.config.ts` exists: reuse `use` from `playwright.config.ts`, `testDir: './tools'`, one Chromium project, `reporter: 'list'`, `retries: 0`.
2. Write or update `tools/brain.spec.ts`. For each requested section:
   - root = `page.locator('#<anchor>')`, or for sections without an anchor the container of `getByRole('heading', { name })`;
   - `await root.scrollIntoViewIfNeeded()`; write `await root.ariaSnapshot()` to `docs/brain/aria/<anchor>.yml` (use `node:fs`);
   - for dynamic sections, act and observe with web-first assertions or `expect.poll` (no sleeps) and append findings to `docs/brain/BEHAVIOUR.md`: what you did, what changed, exact texts, rough timing.
3. Run `npm run brain`.
4. From the snapshots, write `docs/brain/LOCATORS.md`:

   | Section | Element | Locator (relative to root) | Why this one | Verified |
   |---|---|---|---|---|

   Mark "Verified: yes" only if the brain run located it with exactly one match (`await expect(locator).toHaveCount(1)` inside the brain spec).
5. List anything ambiguous (two elements with the same name, no accessible name, missing label) under "Open questions" in `docs/RUN_REPORT.md`.
