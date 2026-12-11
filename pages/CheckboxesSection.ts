import type { Locator, Page } from '@playwright/test';
import { step } from '../helpers/step';

export type CheckboxOption = 'Option 1' | 'Option 2' | 'Option 3 (Checked)' | 'Option 4 (Disabled)';
export type RadioChoice = 'Yes' | 'No' | 'Maybe';

/** #checkboxes — "Checkboxes & Radio Buttons"; locators from docs/brain/LOCATORS.md. */
export class CheckboxesSection {
  readonly root: Locator;

  constructor(readonly page: Page) {
    this.root = page.locator('#checkboxes');
  }

  option(name: CheckboxOption): Locator {
    return this.root.getByRole('checkbox', { name, exact: true });
  }

  radio(name: RadioChoice): Locator {
    return this.root.getByRole('radio', { name, exact: true });
  }

  @step('Toggle checkbox option')
  async toggle(name: CheckboxOption): Promise<void> {
    await this.option(name).click();
  }

  @step('Choose radio answer')
  async choose(name: RadioChoice): Promise<void> {
    await this.radio(name).check();
  }
}
