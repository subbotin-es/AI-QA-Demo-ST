# Run report — 2026-12-11, start 15:04 (local)

_In progress._

## Decisions made
- `playwright.config.ts` exports `sharedUse` so `tools/brain.config.ts` reuses the same `use` block (CLAUDE.md §9 asks for "the same use block"; a named export is the simplest typed way).
- Parallel `test-critic` reviews: each critic uses its own sabotage file `tests/zz-sabotage-<section>.spec.ts` (not the shared `zz-sabotage.spec.ts`) so reviews can run while the next section is built.
- My own `test:repeat` runs use `--output=test-results-main` (ignored via `test-results-*/` in `.gitignore`): one alerts run failed with `ENOENT` on trace files because a parallel critic run cleared the shared `test-results/` folder. Infrastructure clash, not a product failure; the rerun was green 3/3.

## Suspected bugs
- **Alerts & Modals — Confirm does not close the modal.** Evidence: `docs/brain/BEHAVIOUR.md` → `click "Confirm" → modal visible=true; no DOM change observed`, while Cancel and × set `#test-modal` to `display: none`. Test `closes the modal with Confirm` keeps the expectation (`toBeHidden`) and is marked `test.fail()`; the critic's sabotage run (with `test.fail` removed) failed, confirming the behaviour.
