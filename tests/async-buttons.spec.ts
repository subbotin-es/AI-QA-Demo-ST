import { test, expect } from '../fixtures/base.fixture';
import { meta } from '../helpers/meta';

// State sequences and texts come from docs/brain/BEHAVIOUR.md (Async Button States):
// Submit Order: idle → loading "Processing..." (disabled) → success "✓ Order Confirmed" after ~1.5 s
// Delete Record: idle → loading "Deleting..." (disabled) → error "✗ Server Error 500" after ~2 s
// Reset All: every button back to idle with its default text, status cleared
test.describe('Async Button States', () => {
  test('confirms an order after a loading state', { tag: ['@smoke', '@async-buttons'] }, async ({ asyncButtons }) => {
    await meta({ feature: 'Async Button States', story: 'Success cycle', severity: 'critical' });
    const button = asyncButtons.submitOrder;
    await expect(button).toHaveAttribute('data-state', 'idle');

    await asyncButtons.clickSubmitOrder();

    await expect.soft(button).toHaveAttribute('data-state', 'loading');
    await expect.soft(button).toHaveText('Processing...');
    await expect.soft(asyncButtons.status).toHaveText(/^Request sent at /); // exact time varies
    await expect.soft(button).toBeDisabled();

    await expect(button).toHaveAttribute('data-state', 'success');
    await expect.soft(button).toHaveText('✓ Order Confirmed');
    await expect.soft(button).toBeEnabled();
    await expect.soft(asyncButtons.status).toHaveText('Success response received after 1500ms');
  });

  test('reports a server error after a loading state', { tag: ['@regression', '@async-buttons'] }, async ({ asyncButtons }) => {
    await meta({ feature: 'Async Button States', story: 'Error cycle', severity: 'normal' });
    const button = asyncButtons.deleteRecord;
    await expect(button).toHaveAttribute('data-state', 'idle');

    await asyncButtons.clickDeleteRecord();

    await expect.soft(button).toHaveAttribute('data-state', 'loading');
    await expect.soft(button).toHaveText('Deleting...');
    await expect.soft(button).toBeDisabled();

    await expect(button).toHaveAttribute('data-state', 'error');
    await expect.soft(button).toHaveText('✗ Server Error 500');
    await expect.soft(button).toBeEnabled();
    await expect.soft(asyncButtons.status).toHaveText('Error response received after 2000ms — HTTP 500');
  });

  test('returns every button to its default state on reset', { tag: ['@regression', '@async-buttons'] }, async ({ asyncButtons }) => {
    await meta({ feature: 'Async Button States', story: 'Reset', severity: 'normal' });
    await asyncButtons.clickSubmitOrder();
    await asyncButtons.clickDeleteRecord();
    await expect(asyncButtons.submitOrder).toHaveAttribute('data-state', 'success');
    await expect(asyncButtons.deleteRecord).toHaveAttribute('data-state', 'error');

    await asyncButtons.clickResetAll();

    await expect.soft(asyncButtons.submitOrder).toHaveText('Submit Order');
    await expect.soft(asyncButtons.submitOrder).toHaveAttribute('data-state', 'idle');
    await expect.soft(asyncButtons.deleteRecord).toHaveText('Delete Record');
    await expect.soft(asyncButtons.deleteRecord).toHaveAttribute('data-state', 'idle');
    await expect.soft(asyncButtons.submitOrder).toBeEnabled();
    await expect.soft(asyncButtons.deleteRecord).toBeEnabled();
    await expect.soft(asyncButtons.status).toHaveText('');
  });
});
