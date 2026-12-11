import { test, expect } from '../fixtures/base.fixture';
import { meta } from '../helpers/meta';

// Behaviour comes from docs/brain/BEHAVIOUR.md (Dynamic Visibility).
test.describe('Dynamic Visibility', () => {
  test('reveals the secret panel only after consent', { tag: ['@smoke', '@dynamic-visibility'] }, async ({ dynamic }) => {
    await meta({ feature: 'Dynamic Visibility', story: 'Consent reveals panel', severity: 'critical' });
    await expect(dynamic.secretPanel).toBeHidden();

    await dynamic.agreeToTerms();

    await expect(dynamic.secretPanel).toBeVisible(); // gate
    await expect.soft(dynamic.secretText).toHaveText('Secret panel revealed! This element is hidden until checkbox is checked.');
  });

  test('counts every prize claim', { tag: ['@regression', '@dynamic-visibility'] }, async ({ dynamic }) => {
    await meta({ feature: 'Dynamic Visibility', story: 'Click counter', severity: 'normal' });
    await dynamic.agreeToTerms();
    await expect(dynamic.secretPanel).toBeVisible();
    const before = await dynamic.clickCount(); // read, do not assume 0

    await dynamic.claimPrize();
    await expect(dynamic.counter).toHaveText(`Clicked: ${before + 1} times`);
    await dynamic.claimPrize();
    await expect(dynamic.counter).toHaveText(`Clicked: ${before + 2} times`);
  });

  test('hides the panel again on withdrawal and keeps the count', { tag: ['@regression', '@dynamic-visibility'] }, async ({ dynamic }) => {
    await meta({ feature: 'Dynamic Visibility', story: 'Withdraw consent', severity: 'minor' });
    // Persistence is the observed behaviour: BEHAVIOUR.md records counter "Clicked: 3 times" after re-checking consent.
    await dynamic.agreeToTerms();
    await expect(dynamic.secretPanel).toBeVisible();
    const before = await dynamic.clickCount();
    await dynamic.claimPrize();
    const expected = `Clicked: ${before + 1} times`;
    await expect(dynamic.counter).toHaveText(expected);

    await dynamic.withdrawConsent();
    await expect.soft(dynamic.consent).not.toBeChecked();
    await expect.soft(dynamic.secretPanel).toBeHidden();

    await dynamic.agreeToTerms();
    await expect.soft(dynamic.secretPanel).toBeVisible();
    await expect.soft(dynamic.counter).toHaveText(expected);
  });
});
