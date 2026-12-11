import type { Locator, Page } from '@playwright/test';
import { step } from '../helpers/step';
import type { Country, Interest } from '../types';

/** #dropdowns — locators from docs/brain/LOCATORS.md. */
export class DropdownsSection {
  readonly root: Locator;
  readonly country: Locator;
  readonly interests: Locator;

  constructor(readonly page: Page) {
    this.root = page.locator('#dropdowns');
    this.country = this.root.getByRole('combobox', { name: 'Select Country:' });
    this.interests = this.root.getByRole('listbox', { name: 'Select Multiple:' });
  }

  @step('Select country')
  async selectCountry(country: Country): Promise<void> {
    await this.country.selectOption({ label: country });
  }

  @step('Select interests')
  async selectInterests(interests: readonly Interest[]): Promise<void> {
    await this.interests.selectOption(interests.map((label) => ({ label })));
  }

  /** Visible label of the selected country option. */
  @step('Read selected country')
  async selectedCountry(): Promise<string> {
    return this.country.evaluate((el) => {
      if (!(el instanceof HTMLSelectElement)) throw new Error('Select Country is not a <select>');
      return (el.selectedOptions[0]?.textContent ?? '').trim();
    });
  }

  /** Labels of the currently selected interests, in page order. */
  @step('Read selected interests')
  async selectedInterests(): Promise<string[]> {
    return this.interests.evaluate((el) => {
      if (!(el instanceof HTMLSelectElement)) throw new Error('Select Multiple is not a <select>');
      return Array.from(el.selectedOptions, (o) => (o.textContent ?? '').trim());
    });
  }
}
