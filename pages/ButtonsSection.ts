import type { Locator, Page } from '@playwright/test';

export type ButtonName = 'Primary Button' | 'Secondary Button' | 'Success Button' | 'Danger Button' | 'Disabled Button';

/** #buttons — locators from docs/brain/LOCATORS.md. */
export class ButtonsSection {
  readonly root: Locator;
  readonly primary: Locator;
  readonly secondary: Locator;
  readonly success: Locator;
  readonly danger: Locator;
  readonly disabled: Locator;

  constructor(readonly page: Page) {
    this.root = page.locator('#buttons');
    this.primary = this.root.getByRole('button', { name: 'Primary Button' });
    this.secondary = this.root.getByRole('button', { name: 'Secondary Button' });
    this.success = this.root.getByRole('button', { name: 'Success Button' });
    this.danger = this.root.getByRole('button', { name: 'Danger Button' });
    this.disabled = this.root.getByRole('button', { name: 'Disabled Button' });
  }

  button(name: ButtonName): Locator {
    return this.root.getByRole('button', { name });
  }

}
