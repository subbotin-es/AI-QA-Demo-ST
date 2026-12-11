# CLAUDE.md — QA Lab: Playwright + TypeScript + Allure

> **The authoritative specification for Claude Code in this repository.**
> Read it fully at the start of every task. Rules in section 3 are absolute.
> Never invent a locator, a requirement or an expected result. If something is unknown, discover it (section 7) or write it down as an open question (section 17). Do not guess.

**Author:** Evgenii Subbotin
**Project:** QA Lab Cross-Stack Series — Stack 1: Playwright + TypeScript
**Target:** https://subbotin.es/QA-Lab/qa-lab.html
**Stack:** Playwright · TypeScript · Allure Report 3 · ESLint · GitHub Actions · GitHub Pages
**Version:** 2.0 | December 2026 (replaces 1.0, April 2026)
**Repository:** `[git remote — to be added]`

---

## 0. What changed from v1.0

| Area | v1.0 (April 2026) | v2.0 (now) | Why |
|---|---|---|---|
| Where rules live | One long CLAUDE.md | Short CLAUDE.md + `.claude/rules/` (path-scoped) + `.claude/skills/` + one subagent | The agent loads only what the task needs; procedures are reusable |
| Enforcement | Rules as text only | `.claude/settings.json` permissions + hooks block what the rules forbid | A rule that can be skipped is a preference |
| Locators | Guessed CSS, `.first()` | Discovered from the live page into `docs/brain/`; section-scoped role/label/text locators | Never invent a locator |
| Steps | Allure-only `@step`, `experimentalDecorators` | Standard TS decorator wrapping `test.step` (Allure picks it up) | No legacy decorator flags; works in the HTML report too |
| Allure | `allure-commandline` (Java), `allure.feature()` from `allure-playwright` | Allure Report 3 (`allure` npm package, no Java); metadata via `allure-js-commons` behind one helper | Current packages; one place to change if the API moves |
| Lint | `.eslintrc.json` | `eslint.config.mjs` (flat config) + `eslint-plugin-playwright` | Flat config is the only format in current ESLint; bans `waitForTimeout`, focused tests, missing `await` |
| Node | 20 (end of life April 2026) | 24 LTS | Supported runtime |
| CI | `peaceiris/actions-gh-pages`, 2 retries | Official Pages actions; 1 retry; flaky tests reported, not hidden | Retries are a symptom, not a fix |
| Quality gate | "Has one assertion" | Independent `test-critic` subagent + sabotage check + 3-in-a-row green | The author of a test is its worst reviewer |
| Coverage map | 14 assumed sections | 15 sections with real anchors from the live page (section 1) | v1 missed Links and Images and never verified anchors such as `#alerts` |

---

## 1. What this project does

An isolated Playwright + TypeScript UI test framework for the QA Lab page. It demonstrates current automation practice: section-scoped Page Objects, typed fixtures, parallel cross-browser runs, Allure reports published from CI, and an AI agent working inside guardrails.

**Portfolio artefact #1 in the Cross-Stack Series** — same target, different stacks:

```
Stack 1: Playwright + TypeScript   ← this project
Stack 2: Pytest + Python
Stack 3: Selenium + Java + TestNG
Stack 4: Cypress + JavaScript
```

### Coverage map — what the page actually contains (read 11 Dec 2026)

Anchors come from the page's own navigation. Element names are the visible texts. **Verify every one in Phase 0 before using it.**

| # | Section | Anchor | Visible elements | Priority |
|---|---|---|---|---|
| 1 | Buttons | `#buttons` | Primary, Secondary, Success, Danger, Disabled Button | P1 |
| 2 | Forms — "Registration Form" | `#forms` | Full Name, Email, Age, Phone; Register | P1 |
| 3 | Input Fields | `#inputs` | Text, Number, Date, Search, URL inputs | P2 |
| 4 | Checkboxes & Radio Buttons | `#checkboxes` | Option 1–4 (3 pre-checked, 4 disabled); radios Yes / No / Maybe | P1 |
| 5 | Dropdowns | `#dropdowns` | Select Country (US, Canada, UK, Australia, Other); Select Multiple (Programming, Testing, Design, Marketing) | P1 |
| 6 | Tables | `#tables` | ID, Name, Email, Status, Action; 3 rows; Edit per row | P2 |
| 7 | Alerts & Modals | `#alerts` | Success / Warning / Error / Info alerts; Open Modal → "Test Modal Window" with ×, Confirm, Cancel | P1 |
| 8 | Links | `#links` | Internal, External (example.com), Disabled link | P3 |
| 9 | Images | `#images` | 3 images with alt texts | P3 |
| 10 | Dynamic Visibility | `#dynamic-visibility` | "I agree to terms and conditions" → hidden panel; "Claim Your Prize" + "Clicked: N times" | P1 |
| 11 | Async Button States | `#async-buttons` | Submit Order, Delete Record, Reset All: default → loading → success/error | P2 |
| 12 | IFrame Elements | `#iframes` | Frame loading `iframe-target.html` | P2 |
| 13 | Drag and Drop | `#drag-drop` | Item Alpha / Beta / Gamma → "TARGET — drop here" | P2 |
| 14 | Slider | (no anchor) | "Adjust Value: 50" | P3 |
| 15 | Text Area | (no anchor) | "Message:" | P3 |

Sections without an anchor are located by their heading (`getByRole('heading', { name: … })`) and the nearest container. Text Elements and the contact block are out of scope.

---

## 2. How this repository is organised for the agent

Three kinds of instruction live in three kinds of place. Do not mix them.

| Kind | Where | Who writes it | Loaded when |
|---|---|---|---|
| **Rules** — how we work, what is forbidden | `CLAUDE.md`, `.claude/rules/*.md` | Humans, reviewed in PRs | CLAUDE.md every session; a rule with `paths:` when a matching file is touched |
| **Knowledge** — what exists on the page and in the repo | `docs/brain/` | Generated (Phase 0, `npm run brain`) — never edited by hand | Read before writing a Page Object or test |
| **Procedures** — how to do a recurring task | `.claude/skills/<name>/SKILL.md`, `.claude/agents/*.md` | Humans (agent may draft, human approves) | On `/name` or when the task matches |
| **Enforcement** — what is blocked whatever the text says | `.claude/settings.json` (permissions + hooks), `eslint.config.mjs`, `tsc` | Humans | Always |

Available procedures:

| Skill / agent | Use it to |
|---|---|
| `/demo-run` | Run the live-lecture build (section 17) — humans start it, the model never invokes it on its own |
| `/build-brain` | Discover the live page and regenerate `docs/brain/` |
| `/page-object` | Write or update one section Page Object |
| `/section-tests` | Write the spec file for one section |
| `/triage-failure` | Diagnose a red or flaky test — root cause first, fix second |
| `test-critic` (subagent) | Independent review of generated tests, including the sabotage check |

Personal preferences go in `CLAUDE.local.md` (git-ignored), never in this file.

---

## 3. Absolute rules

```
NEVER invent a locator — use only what docs/brain/ records; if it is missing, run /build-brain
NEVER use page.waitForTimeout() or any fixed sleep — use web-first assertions or expect.poll
NEVER put assertions in Page Objects — they expose locators and actions; tests assert
NEVER weaken an assertion or change an expected value to make a test pass — report a suspected bug instead
NEVER use `any` — type everything; `unknown` plus narrowing if you must
NEVER hard-code the base URL — use baseURL from playwright.config.ts and relative paths
NEVER use .first()/.nth() to escape a strict-mode violation — scope the locator to its section instead
NEVER read or print .env; NEVER commit secrets
NEVER run blocking commands in an agent session: show-report, allure open, --ui, --headed, codegen
NEVER edit .claude/ or .github/ unless the task explicitly says so
ALWAYS scope every locator to its section root (this.root = page.locator('#<anchor>'))
ALWAYS prefer getByRole → getByLabel → getByPlaceholder → getByText → CSS, in that order
ALWAYS one spec file per page section, one Page Object per section
ALWAYS tag tests: one of @smoke / @regression, plus @<section>
ALWAYS wrap Page Object actions with the @step decorator (helpers/step.ts)
ALWAYS use expect.soft for multi-field checks in a single state
ALWAYS run `npm run typecheck` and `npm run lint` before you say a task is done
ALWAYS stop after two failed attempts at the same problem and record it as an open question
```

Rules 2, 3, 5, 6, 8, 9 and 10 are also enforced mechanically — by hooks, lint or permissions (section 15). Do not try to work around a hook — read its message and change the approach.

---

## 4. Tech stack

| Layer | Technology | Version | Why |
|---|---|---|---|
| Runtime | Node.js | 24 LTS | Node 20 reached end of life in April 2026 |
| Test runner | `@playwright/test` | latest (1.66 on 11 Dec 2026; ≥ 1.57 required) | Auto-waiting, three engines, aria snapshots, `failOnFlakyTests` |
| Language | TypeScript | **~6.0 (pinned)**, `strict` | TypeScript 7 is out, but `typescript-eslint` 8.x supports < 6.1 — `npm i typescript` alone installs 7 and breaks lint |
| Reporting | `allure-playwright` 3.x + `allure` (Allure Report 3) | latest | Node-only, no Java; steps and attachments from `test.step` |
| Lint | ESLint flat config + `typescript-eslint` + `eslint-plugin-playwright` | latest (ESLint 10) | Bans `any`, floating promises, `waitForTimeout`, focused tests |
| CI/CD | GitHub Actions + GitHub Pages (official actions) | current | Free tier |
| Browsers | Chromium (primary), Firefox, WebKit | bundled | Cross-browser from one codebase |

No Selenium, no Jest, no extra assertion or test libraries. Budget: $0 per month.
If a package's current API differs from a snippet below, follow the installed version's documentation, keep the intent, and note the difference in `docs/RUN_REPORT.md`.

---

## 5. Repository structure

```
qa-lab-playwright/
├── CLAUDE.md                     ← this file: rules, read every session
├── CLAUDE.local.md               ← personal, git-ignored (optional)
├── .claude/
│   ├── settings.json             ← permissions + hooks (enforced, committed)
│   ├── settings.local.json       ← personal overrides (git-ignored)
│   ├── rules/
│   │   ├── pages.md              ← loaded when pages/** is touched
│   │   └── tests.md              ← loaded when tests/** is touched
│   ├── skills/
│   │   ├── demo-run/SKILL.md
│   │   ├── build-brain/SKILL.md
│   │   ├── page-object/SKILL.md
│   │   ├── section-tests/SKILL.md
│   │   └── triage-failure/SKILL.md
│   ├── agents/
│   │   └── test-critic.md
│   └── hooks/
│       ├── guard-code.mjs        ← PreToolUse: blocks forbidden code before it lands
│       ├── lint-file.mjs         ← PostToolUse: ESLint on the edited file
│       └── typecheck-on-stop.mjs ← Stop: no "done" with TypeScript errors
├── docs/
│   ├── brain/                    ← GENERATED knowledge — never hand-edit
│   │   ├── aria/<section>.yml    ← aria snapshot per section
│   │   ├── LOCATORS.md           ← verified locator per element
│   │   └── BEHAVIOUR.md          ← observed dynamic behaviour (async, modal, visibility)
│   └── RUN_REPORT.md             ← written by the agent at the end of each run
├── tools/
│   ├── brain.config.ts           ← Playwright config for the discovery run
│   └── brain.spec.ts             ← writes docs/brain/
├── pages/
│   ├── QALabPage.ts              ← navigation, section scrolling
│   └── <Section>Section.ts       ← one per section in the coverage map
├── fixtures/base.fixture.ts      ← single setup point for page + sections
├── helpers/
│   ├── step.ts                   ← @step decorator (test.step)
│   └── meta.ts                   ← Allure metadata helper
├── tests/<section>.spec.ts       ← one per section
├── types.ts
├── playwright.config.ts
├── allurerc.mjs
├── eslint.config.mjs
├── tsconfig.json
├── .github/workflows/ci.yml
├── .env.example
└── package.json
```

---

## 6. Install and commands

```bash
npm init -y
npm i -D @playwright/test typescript@~6.0 @types/node \
  allure-playwright allure-js-commons allure \
  eslint typescript-eslint eslint-plugin-playwright
npx playwright install chromium          # firefox webkit in Phase 3
```

Verified together on 11 Dec 2026: Playwright 1.66, TypeScript 6.0, ESLint 10, typescript-eslint 8.75, eslint-plugin-playwright 2.12, allure-playwright 3.16, Allure Report 3.34.

```json
{
  "scripts": {
    "brain": "playwright test -c tools/brain.config.ts",
    "test": "playwright test",
    "test:smoke": "playwright test --grep @smoke",
    "test:chromium": "playwright test --project=chromium",
    "test:repeat": "playwright test --project=chromium --repeat-each=3",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "allure:generate": "allure generate ./allure-results",
    "check": "npm run typecheck && npm run lint && npm run test:chromium"
  }
}
```

Humans open reports with `npx allure open` or `npx playwright show-report`. The agent never runs those (they block).

---

## 7. Phase 0 — Discover before you write (the brain)

Never write a Page Object for a section whose `docs/brain/` entry is missing or older than the page you are testing.

`tools/brain.spec.ts` is a Playwright script, not a test of the product:

1. Opens the QA Lab page.
2. For every section in the coverage map, scopes to its root (anchor or heading container) and writes `await root.ariaSnapshot()` to `docs/brain/aria/<section>.yml`.
3. For dynamic sections, observes and records behaviour in `docs/brain/BEHAVIOUR.md`:
   - async buttons: click each, record the sequence of texts/states with `expect.poll` (no sleeps) and the approximate duration;
   - modal: what opens, what Confirm / Cancel / × do, what text changes afterwards;
   - dynamic visibility: what appears after the checkbox, how the counter text changes per click;
   - iframe: whether it loads, its `src`, one stable inner element;
   - drag and drop: whether `locator.dragTo()` moves an item, and what changes in the target.
4. Builds `docs/brain/LOCATORS.md`: one row per element — section, element, chosen locator, why, verified (yes/no).

Run it with `npm run brain`. Re-run it whenever a locator fails with "element not found" before changing any Page Object.

---

## 8. Types — define first

```typescript
// types.ts — adjust literals to what docs/brain/ records
export type SectionAnchor =
  | 'buttons' | 'forms' | 'inputs' | 'checkboxes' | 'dropdowns' | 'tables'
  | 'alerts' | 'links' | 'images' | 'dynamic-visibility' | 'async-buttons'
  | 'iframes' | 'drag-drop';

export type AsyncAction = 'Submit Order' | 'Delete Record' | 'Reset All';
export type AsyncButtonState = 'default' | 'loading' | 'success' | 'error';

export interface RegistrationForm {
  fullName: string;
  email: string;
  age: number;
  phone: string;
}

export interface TableRow {
  id: string;
  name: string;
  email: string;
  status: 'Active' | 'Inactive';
}

export type Country = 'United States' | 'Canada' | 'United Kingdom' | 'Australia' | 'Other';
export type Interest = 'Programming' | 'Testing' | 'Design' | 'Marketing';

export type Severity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';
export interface TestMeta {
  feature: string;
  story: string;
  severity: Severity;
}
```

Test data is synthetic and lives next to the types or in `data/` — never real people.

---

## 9. Configuration files

### playwright.config.ts

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  failOnFlakyTests: !!process.env.CI,     // a pass-on-retry is reported as a failure in CI
  workers: process.env.CI ? 4 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['allure-playwright', { resultsDir: 'allure-results', detail: true }],
  ],

  use: {
    baseURL: process.env.BASE_URL ?? 'https://subbotin.es',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
  ],
});
```

`tools/brain.config.ts` imports the same `use` block, sets `testDir: './tools'`, one Chromium project and a `list` reporter only.

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022", "DOM"],
    "types": ["node"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["tests/**/*", "pages/**/*", "fixtures/**/*", "helpers/**/*", "tools/**/*", "*.ts"]
}
```

Do **not** add `experimentalDecorators` or `emitDecoratorMetadata`: the step decorator uses standard TC39 decorators, which Playwright's transpiler and `tsc` both understand. `types: ["node"]` is required — TypeScript 6 no longer includes `@types/node` by default, and `process.env` in the config fails without it.

### eslint.config.mjs

```javascript
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default defineConfig(
  { ignores: ['node_modules', 'playwright-report', 'test-results', 'allure-results', 'allure-report', '.claude/**', '**/*.mjs'] },
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
    },
  },
  {
    files: ['tests/**/*.ts', 'pages/**/*.ts', 'tools/**/*.ts'],
    ...playwright.configs['flat/recommended'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-focused-test': 'error',
      'playwright/no-force-option': 'error',
      'playwright/missing-playwright-await': 'error',
    },
  },
);
```

### allurerc.mjs

```javascript
import { defineConfig } from 'allure';

export default defineConfig({
  name: 'QA Lab — Playwright + TypeScript',
  output: './allure-report',
});
```

### .env.example

```
BASE_URL=https://subbotin.es
```

---

## 10. Helpers — steps and metadata

```typescript
// helpers/step.ts — standard decorator; every call shows as a step in the HTML and Allure reports
import { test } from '@playwright/test';

export function step(title?: string) {
  return function <This, Args extends unknown[], Return>(
    target: (this: This, ...args: Args) => Promise<Return>,
    context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Promise<Return>>,
  ) {
    return function (this: This, ...args: Args): Promise<Return> {
      const name = title ?? `${String((this as object).constructor.name)}.${String(context.name)}`;
      return test.step(name, () => target.call(this, ...args), { box: true });
    };
  };
}
```

```typescript
// helpers/meta.ts — the only file that imports the Allure runtime API
import * as allure from 'allure-js-commons';
import type { TestMeta } from '../types';

export async function meta({ feature, story, severity }: TestMeta): Promise<void> {
  await allure.feature(feature);
  await allure.story(story);
  await allure.severity(severity);
}
```

If the Allure API changes, only `meta.ts` changes.

---

## 11. Page Object standard — section-scoped

```typescript
// pages/FormsSection.ts — illustrative: use the locators docs/brain/LOCATORS.md records
import type { Locator, Page } from '@playwright/test';
import { step } from '../helpers/step';
import type { RegistrationForm } from '../types';

export class FormsSection {
  readonly root: Locator;
  readonly fullName: Locator;
  readonly email: Locator;
  readonly age: Locator;
  readonly phone: Locator;
  readonly register: Locator;

  constructor(readonly page: Page) {
    this.root     = page.locator('#forms');
    this.fullName = this.root.getByLabel('Full Name');
    this.email    = this.root.getByLabel('Email');
    this.age      = this.root.getByLabel('Age');
    this.phone    = this.root.getByLabel('Phone');
    this.register = this.root.getByRole('button', { name: 'Register' });
  }

  @step('Fill registration form')
  async fill(data: RegistrationForm): Promise<void> {
    await this.fullName.fill(data.fullName);
    await this.email.fill(data.email);
    await this.age.fill(String(data.age));
    await this.phone.fill(data.phone);
  }

  @step('Submit registration form')
  async submit(): Promise<void> {
    await this.register.click();
  }
}
```

Rules for every Page Object (also in `.claude/rules/pages.md`):
- `root` first; every other locator is built from `root`.
- Locators are `readonly` properties; actions are `async` methods with `@step`.
- Methods return `void`, a `Locator`, or a typed value read from the page — never a boolean verdict.
- No `expect` imports in `pages/`.

---

## 12. Fixture — single setup point

```typescript
// fixtures/base.fixture.ts
import { test as base } from '@playwright/test';
import { QALabPage } from '../pages/QALabPage';
import { ButtonsSection } from '../pages/ButtonsSection';
import { FormsSection } from '../pages/FormsSection';
// …one import per section that exists

type Sections = {
  qaLab: QALabPage;
  buttons: ButtonsSection;
  forms: FormsSection;
};

export const test = base.extend<Sections>({
  qaLab: async ({ page }, use) => {
    const qaLab = new QALabPage(page);
    await qaLab.open();
    await use(qaLab);
  },
  buttons: async ({ qaLab }, use) => { await use(new ButtonsSection(qaLab.page)); },
  forms:   async ({ qaLab }, use) => { await use(new FormsSection(qaLab.page)); },
});

export { expect } from '@playwright/test';
```

Section fixtures depend on `qaLab`, so the page is always open. No `beforeEach` with navigation in spec files.

---

## 13. Test standard

```typescript
// tests/dynamic-visibility.spec.ts — illustrative; texts come from docs/brain/
import { test, expect } from '../fixtures/base.fixture';
import { meta } from '../helpers/meta';

test.describe('Dynamic visibility', () => {
  test('reveals the secret panel only after consent', { tag: ['@smoke', '@dynamic-visibility'] }, async ({ dynamic }) => {
    await meta({ feature: 'Dynamic Visibility', story: 'Consent reveals panel', severity: 'critical' });

    await expect(dynamic.secretPanel).toBeHidden();
    await dynamic.agreeToTerms();
    await expect(dynamic.secretPanel).toBeVisible();
  });

  test('counts every prize claim', { tag: ['@regression', '@dynamic-visibility'] }, async ({ dynamic }) => {
    await meta({ feature: 'Dynamic Visibility', story: 'Click counter', severity: 'normal' });

    const before = await dynamic.clickCount();      // read, do not assume 0
    await dynamic.claimPrize();
    await dynamic.claimPrize();
    await expect(dynamic.counter).toHaveText(`Clicked: ${before + 2} times`);
  });
});
```

```typescript
// tests/forms.spec.ts — illustrative
test.describe('Registration form', () => {
  test('keeps all values after typing', { tag: ['@regression', '@forms'] }, async ({ forms }) => {
    await meta({ feature: 'Forms', story: 'Field input', severity: 'normal' });

    await forms.fill({ fullName: 'Test User', email: 'test.user@example.com', age: 30, phone: '+10000000000' });

    await expect.soft(forms.fullName).toHaveValue('Test User');
    await expect.soft(forms.email).toHaveValue('test.user@example.com');
    await expect.soft(forms.age).toHaveValue('30');
    await expect.soft(forms.phone).toHaveValue('+10000000000');
  });
});
```

A test is acceptable only if:
- its title states the behaviour, not the action ("accepts a valid registration", not "click register");
- it asserts an outcome the brain recorded — state, text, value, visibility — never merely that an element exists;
- it would fail if the behaviour broke (the critic checks this with a sabotage run);
- it carries `meta()` and the tags from rule 14.

If the page does not show a documented outcome (for example the form has no success message), say so in the test name and assert what the page does show; never assert on something you hoped would happen.

---

## 14. Section notes and known trade-offs

| Section | Approach | Rationale |
|---|---|---|
| Async buttons | `await expect(button).toHaveText(…)` for each recorded state; `expect.poll` for timing-sensitive sequences | No sleeps; the recorded sequence comes from `BEHAVIOUR.md` |
| Dynamic visibility | Assert hidden → check box → visible; counter text increments per click | Counter start value read first, not assumed to be 0 |
| Alerts & modals | Modal is in-page: assert dialog visible, Confirm / Cancel / × each close it; check `BEHAVIOUR.md` for side effects | If a native `dialog` event fires instead, handle with `page.once('dialog', …)` and record it |
| IFrame | `page.locator('#iframes iframe').contentFrame()` or `frameLocator` | If cross-origin blocks access, `test.skip(true, reason)` and record it |
| Drag and drop | `locator.dragTo()` first; mouse-event fallback only if the brain shows `dragTo` fails | HTML5 drag events are not uniform across engines |
| Slider | `fill()` on `input[type=range]` or keyboard arrows; assert the displayed value | More reliable than mouse drag |
| Disabled controls | `toBeDisabled()`; never `click({ force: true })` | Force-clicking hides the bug we test for |

Record any new trade-off here (human approval) and in `RUN_REPORT.md` (agent).

---

## 15. Quality gates — enforced, not hoped for

| Gate | Where | Blocks |
|---|---|---|
| Permissions | `.claude/settings.json` | Reading `.env`; `git push`; `rm -rf`; `curl`/`wget`; blocking report servers |
| `guard-code` hook (PreToolUse) | `.claude/hooks/guard-code.mjs` | Writing `waitForTimeout`, `test.only`, `: any`/`as any`, hard-coded `https://subbotin.es`, `force: true`, `expect` in `pages/` |
| `lint-file` hook (PostToolUse) | `.claude/hooks/lint-file.mjs` | Shows ESLint errors for the file just edited, so they are fixed immediately |
| `typecheck-on-stop` hook (Stop) | `.claude/hooks/typecheck-on-stop.mjs` | Finishing a task while `tsc --noEmit` reports errors |
| `test-critic` subagent | `.claude/agents/test-critic.md` | Verdict pass / revise / reject per spec file; revise at most twice |
| Sabotage check | critic | A test that still passes with its key expectation deliberately broken is rejected |
| Stability | `npm run test:repeat` | A test must pass 3 times in a row on Chromium |

**Assertion-change rate must stay at zero.** If a test fails because the page behaves differently from the brain, re-run `/build-brain`, then either update the expectation from the new evidence (and say so) or mark the test `test.fail()` with a suspected-bug note. Never edit an expectation just to reach green.

### Definition of done — per section

```
□ docs/brain/ entry exists and was generated, not typed
□ Page Object: root-scoped locators from LOCATORS.md, @step on every action, no expect
□ Spec: meta(), tags, outcome assertions, expect.soft for multi-field checks
□ npm run typecheck — zero errors
□ npm run lint — zero errors
□ npm run test:repeat -- tests/<section>.spec.ts — green 3/3
□ test-critic verdict: pass
□ Commit: test(<section>): <behaviour covered>
```

---

## 16. CI/CD — GitHub Actions and Pages

```yaml
# .github/workflows/ci.yml
name: QA Lab — Playwright + Allure

on:
  push: { branches: [main] }
  pull_request: { branches: [main] }
  schedule: [{ cron: '0 8 * * 1' }]   # Monday 08:00 UTC regression
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency: { group: pages, cancel-in-progress: false }

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint
      - run: npx playwright install --with-deps
      - run: npx playwright test
        env: { BASE_URL: https://subbotin.es }
      - if: always()
        run: npm run allure:generate
      - if: always()
        uses: actions/upload-artifact@v4
        with: { name: playwright-report, path: playwright-report/, retention-days: 14 }
      - if: always() && github.ref == 'refs/heads/main'
        uses: actions/upload-pages-artifact@v3
        with: { path: allure-report }

  deploy:
    if: always() && github.ref == 'refs/heads/main'
    needs: test
    runs-on: ubuntu-latest
    environment: { name: github-pages, url: '${{ steps.deployment.outputs.page_url }}' }
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

GitHub settings: Pages → Source: **GitHub Actions**. Report URL: `https://<user>.github.io/qa-lab-playwright/`.

---

## 17. Live demo run — `/demo-run`

Used at the start of Lecture 3: a human starts it, the lecture runs for about 35 minutes, then the result is reviewed in the IDE. The full prompt lives in `.claude/skills/demo-run/SKILL.md`. Summary:

**Before the lecture (human checklist):**
```
□ Node 24, npm, Claude Code signed in
□ Empty folder qa-lab-playwright/ containing only CLAUDE.md, .claude/, docs/brain/README.md, .gitignore, .env.example
□ Run `claude` once in the folder and accept the folder-trust prompt (hooks and settings load only after that)
□ Browsers cached: in a scratch folder with the same Playwright version, `npx playwright install chromium`
□ https://subbotin.es/QA-Lab/qa-lab.html opens from this network
□ Fallback: last good run committed on branch demo/fallback
```

**Start:** `claude --permission-mode acceptEdits`, then type `/demo-run`.

**Scope, in order:**
1. Phase 0 — install, configs, helpers, `npm run brain` for sections 1, 2, 4, 5, 7, 10 (and 11 if time allows).
2. `QALabPage` + Page Objects for Buttons, Forms, Checkboxes & Radios, Dropdowns, Alerts & Modals, Dynamic Visibility.
3. One spec per section: 2–4 tests each, at least one `@smoke`.
4. Chromium only. Each spec green 3/3 (`test:repeat`).
5. `test-critic` on every spec.
6. Stretch, only if under 30 minutes so far: Async Button States.

**Unattended means nobody answers questions.** Do not ask; decide the most reasonable option, record it in `RUN_REPORT.md`, continue. Stop starting new sections after 35 minutes (check `date`).

**`docs/RUN_REPORT.md` format:**
```
# Run report — <date, start–end time>
## Built            sections, files, number of tests
## Results          typecheck / lint / test:repeat per section; critic verdicts
## Decisions made   every assumption, with the evidence
## Open questions   what a human must decide
## Suspected bugs   page behaviour that contradicts the visible intent
## Timing           minutes per phase; total wall-clock
## Not done         anything skipped, and why
```

---

## 18. Later phases (after the demo)

| Phase | Goal | Done when |
|---|---|---|
| 2 | Remaining sections: Inputs, Tables, Async, IFrame, Drag & Drop, Slider, Text Area, Links, Images | Every row of the coverage map has a spec; DoD per section |
| 3 | Cross-browser: Firefox and WebKit green; engine-specific skips recorded with reasons | `npx playwright test` green on all three projects |
| 4 | CI and Pages (section 16); README with badge, live report link, coverage table, trade-offs | Action green on `main`; report reachable |
| 5 (optional) | Playwright test agents: `npx playwright init-agents` (planner / generator / healer) compared with this setup | A short comparison note in `docs/` |

Start every phase above the size of one section in **Plan Mode**.

---

## 19. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `strict mode violation: resolved to N elements` | Locator not scoped to the section | Build it from `this.root`; never add `.first()` |
| `element not found` after a page change | Brain is stale | `npm run brain`, then update the Page Object from `LOCATORS.md` |
| `waitForTimeout` blocked by hook or lint | Working as intended | Use `expect(locator).toHaveText()` / `toBeVisible()` / `expect.poll` |
| Decorator type error | `experimentalDecorators` was added | Remove it; standard decorators need no flag |
| Allure report empty | `allure-results/` missing | Check the reporter entry and `resultsDir` in config |
| Pages shows 404 | Pages source not set to GitHub Actions | Settings → Pages → Source: GitHub Actions |
| Green locally, red in CI | Timing or viewport | Read the trace; `/triage-failure`; do not raise timeouts blindly |
| Agent session stops on a prompt | Command not in the allow list | Add the exact command to `.claude/settings.local.json`, not to `settings.json` |

---

## 20. Git

Branches: `main` (CI + Pages), `feat/<section>`, `fix/<section>`, `chore/<topic>`.
Commits: `type(scope): description` — `test`, `fix`, `chore`, `docs`, `refactor`.
Examples: `test(forms): cover registration happy path`, `fix(alerts): scope modal locators to #alerts`.
The agent may commit locally. It never pushes.

---

*End of CLAUDE.md · v2.0 · December 2026 · Evgenii Subbotin · QA Lab Cross-Stack Series — Stack 1*
