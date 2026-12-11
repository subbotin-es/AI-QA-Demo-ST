---
name: page-object
description: Write or update the Page Object for one QA Lab section from docs/brain/LOCATORS.md, following the section-scoped standard. Use when a section needs a new or changed Page Object.
---

# /page-object <section>

1. Read `docs/brain/LOCATORS.md` and `docs/brain/aria/<anchor>.yml` for the section. If either is missing, run `/build-brain` first.
2. Create `pages/<Name>Section.ts` using the pattern in CLAUDE.md §11:
   - `readonly root = page.locator('#<anchor>')`;
   - one `readonly` locator per element in LOCATORS.md, built from `this.root`;
   - actions named for user intent (`agreeToTerms()`, `selectCountry(c: Country)`, `openModal()`), each `@step('…')`;
   - readers return typed values (`clickCount(): Promise<number>`), parsing text with a strict regex and throwing a clear error if it does not match.
3. Register the section in `fixtures/base.fixture.ts` (depends on `qaLab`).
4. `npm run typecheck` and `npm run lint` — zero errors before you continue.
