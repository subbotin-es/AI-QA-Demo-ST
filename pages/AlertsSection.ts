import type { Locator, Page } from '@playwright/test';
import { step } from '../helpers/step';

export type AlertKind = 'success' | 'warning' | 'error' | 'info';

/** #alerts — "Alerts & Modals"; locators from docs/brain/LOCATORS.md. The modal is in-page (no native dialog). */
export class AlertsSection {
  readonly root: Locator;
  readonly openModalButton: Locator;
  readonly modal: Locator;
  readonly modalHeading: Locator;
  readonly confirm: Locator;
  readonly cancel: Locator;
  readonly close: Locator;

  constructor(readonly page: Page) {
    this.root = page.locator('#alerts');
    this.openModalButton = this.root.getByRole('button', { name: 'Open Modal' });
    this.modal = this.root.locator('#test-modal');
    this.modalHeading = this.root.getByRole('heading', { name: 'Test Modal Window' });
    this.confirm = this.root.getByRole('button', { name: 'Confirm' });
    this.cancel = this.root.getByRole('button', { name: 'Cancel' });
    this.close = this.root.locator('#close-modal');
  }

  alert(kind: AlertKind): Locator {
    return this.root.locator(`#alert-${kind}`);
  }

  @step('Open modal')
  async openModal(): Promise<void> {
    await this.openModalButton.click();
  }

  @step('Confirm modal')
  async confirmModal(): Promise<void> {
    await this.confirm.click();
  }

  @step('Cancel modal')
  async cancelModal(): Promise<void> {
    await this.cancel.click();
  }

  @step('Close modal with ×')
  async closeModal(): Promise<void> {
    await this.close.click();
  }
}
