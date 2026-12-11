---
name: section-tests
description: Write the spec file for one QA Lab section — behaviour-named tests with metadata, tags and outcome assertions, proven stable 3 in a row. Use after the section's Page Object exists.
---

# /section-tests <section>

1. Read the Page Object, `docs/brain/BEHAVIOUR.md` and the section row in CLAUDE.md §1. Choose 2–4 behaviours worth protecting. Prefer state changes over "is visible".
2. Write `tests/<anchor>.spec.ts` following CLAUDE.md §13 and `.claude/rules/tests.md`.
3. Suggested behaviours (verify against the brain first):
   - Buttons: enabled buttons are enabled with the right names; Disabled Button is disabled.
   - Forms: values are kept after typing (soft assertions); whatever Register visibly does.
   - Checkboxes & Radios: initial states (3 checked, 4 disabled); toggling 1; radios are mutually exclusive.
   - Dropdowns: country selection is reflected; multi-select keeps several values.
   - Alerts & Modals: four alerts have their texts; modal opens; Confirm, Cancel and × each close it.
   - Dynamic Visibility: panel hidden until consent; counter increments per click from its read start value.
4. Run `npm run test:repeat -- tests/<anchor>.spec.ts`. All runs green, or diagnose with `/triage-failure` — never by raising timeouts.
5. Hand the file to the `test-critic` subagent.
