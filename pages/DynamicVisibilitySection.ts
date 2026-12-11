import type { Locator, Page } from '@playwright/test';
import { step } from '../helpers/step';

/** #dynamic-visibility — locators from docs/brain/LOCATORS.md. */
export class DynamicVisibilitySection {
  readonly root: Locator;
  readonly consent: Locator;
  readonly secretPanel: Locator;
  readonly secretText: Locator;
  readonly claimButton: Locator;
  readonly counter: Locator;

  constructor(readonly page: Page) {
    this.root = page.locator('#dynamic-visibility');
    this.consent = this.root.getByRole('checkbox', { name: 'I agree to terms and conditions' });
    this.secretPanel = this.root.locator('#secret-panel');
    this.secretText = this.root.locator('#secret-text');
    this.claimButton = this.root.getByRole('button', { name: 'Claim Your Prize' });
    this.counter = this.root.locator('#secret-counter');
  }

  @step('Agree to terms')
  async agreeToTerms(): Promise<void> {
    await this.consent.check();
  }

  @step('Withdraw consent')
  async withdrawConsent(): Promise<void> {
    await this.consent.uncheck();
  }

  @step('Claim prize')
  async claimPrize(): Promise<void> {
    await this.claimButton.click();
  }

  /** Number shown in "Clicked: N times". */
  @step('Read click counter')
  async clickCount(): Promise<number> {
    const text = (await this.counter.textContent()) ?? '';
    const match = /^Clicked: (\d+) times$/.exec(text.trim());
    if (!match?.[1]) throw new Error(`Unexpected counter text: "${text}"`);
    return Number(match[1]);
  }
}
