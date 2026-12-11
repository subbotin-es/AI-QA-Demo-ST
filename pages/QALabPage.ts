import type { Locator, Page } from '@playwright/test';
import { step } from '../helpers/step';
import type { SectionAnchor } from '../types';

/** The QA Lab page as a whole: navigation and section roots. */
export class QALabPage {
  static readonly path = '/QA-Lab/qa-lab.html';

  constructor(readonly page: Page) {}

  @step('Open QA Lab page')
  async open(): Promise<void> {
    await this.page.goto(QALabPage.path);
  }

  /** Root container of a section, located by its anchor id. */
  section(anchor: SectionAnchor): Locator {
    return this.page.locator(`#${anchor}`);
  }

  @step('Scroll to section')
  async scrollTo(anchor: SectionAnchor): Promise<void> {
    await this.section(anchor).scrollIntoViewIfNeeded();
  }
}
