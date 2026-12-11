import type { Locator, Page } from '@playwright/test';
import { step } from '../helpers/step';
import type { AsyncAction } from '../types';

/** #async-buttons — "Async Button States"; locators from docs/brain/LOCATORS.md.
 *  Buttons are located by id because their text changes during the cycle. */
export class AsyncButtonsSection {
  readonly root: Locator;
  readonly submitOrder: Locator;
  readonly deleteRecord: Locator;
  readonly resetAll: Locator;
  readonly status: Locator;

  constructor(readonly page: Page) {
    this.root = page.locator('#async-buttons');
    this.submitOrder = this.root.locator('#btn-async-success');
    this.deleteRecord = this.root.locator('#btn-async-error');
    this.resetAll = this.root.locator('#btn-async-reset');
    this.status = this.root.locator('#async-status');
  }

  button(action: AsyncAction): Locator {
    const byAction: Record<AsyncAction, Locator> = {
      'Submit Order': this.submitOrder,
      'Delete Record': this.deleteRecord,
      'Reset All': this.resetAll,
    };
    return byAction[action];
  }

  @step('Submit order')
  async clickSubmitOrder(): Promise<void> {
    await this.submitOrder.click();
  }

  @step('Delete record')
  async clickDeleteRecord(): Promise<void> {
    await this.deleteRecord.click();
  }

  @step('Reset all')
  async clickResetAll(): Promise<void> {
    await this.resetAll.click();
  }
}
