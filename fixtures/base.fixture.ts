// fixtures/base.fixture.ts — single setup point for page + sections
import { test as base } from '@playwright/test';
import { QALabPage } from '../pages/QALabPage';
import { ButtonsSection } from '../pages/ButtonsSection';
import { FormsSection } from '../pages/FormsSection';
import { CheckboxesSection } from '../pages/CheckboxesSection';
import { DropdownsSection } from '../pages/DropdownsSection';
import { AlertsSection } from '../pages/AlertsSection';
import { DynamicVisibilitySection } from '../pages/DynamicVisibilitySection';
import { AsyncButtonsSection } from '../pages/AsyncButtonsSection';

type Sections = {
  qaLab: QALabPage;
  buttons: ButtonsSection;
  forms: FormsSection;
  checkboxes: CheckboxesSection;
  dropdowns: DropdownsSection;
  alerts: AlertsSection;
  dynamic: DynamicVisibilitySection;
  asyncButtons: AsyncButtonsSection;
};

export const test = base.extend<Sections>({
  qaLab: async ({ page }, use) => {
    const qaLab = new QALabPage(page);
    await qaLab.open();
    await use(qaLab);
  },
  buttons: async ({ qaLab }, use) => { await use(new ButtonsSection(qaLab.page)); },
  forms: async ({ qaLab }, use) => { await use(new FormsSection(qaLab.page)); },
  checkboxes: async ({ qaLab }, use) => { await use(new CheckboxesSection(qaLab.page)); },
  dropdowns: async ({ qaLab }, use) => { await use(new DropdownsSection(qaLab.page)); },
  alerts: async ({ qaLab }, use) => { await use(new AlertsSection(qaLab.page)); },
  dynamic: async ({ qaLab }, use) => { await use(new DynamicVisibilitySection(qaLab.page)); },
  asyncButtons: async ({ qaLab }, use) => { await use(new AsyncButtonsSection(qaLab.page)); },
});

export { expect } from '@playwright/test';
