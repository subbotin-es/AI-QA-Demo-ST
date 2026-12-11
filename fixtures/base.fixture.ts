// fixtures/base.fixture.ts — single setup point for page + sections
import { test as base } from '@playwright/test';
import { QALabPage } from '../pages/QALabPage';
import { ButtonsSection } from '../pages/ButtonsSection';
import { FormsSection } from '../pages/FormsSection';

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
  forms: async ({ qaLab }, use) => { await use(new FormsSection(qaLab.page)); },
});

export { expect } from '@playwright/test';
