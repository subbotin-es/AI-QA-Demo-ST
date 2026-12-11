import { test, expect } from '../fixtures/base.fixture';
import { meta } from '../helpers/meta';

test.describe('Buttons', () => {
  test('offers the four action buttons as enabled', { tag: ['@smoke', '@buttons'] }, async ({ buttons }) => {
    await meta({ feature: 'Buttons', story: 'Action buttons are usable', severity: 'critical' });

    await expect.soft(buttons.primary).toBeEnabled();
    await expect.soft(buttons.secondary).toBeEnabled();
    await expect.soft(buttons.success).toBeEnabled();
    await expect.soft(buttons.danger).toBeEnabled();
  });

  test('keeps the Disabled Button disabled', { tag: ['@regression', '@buttons'] }, async ({ buttons }) => {
    await meta({ feature: 'Buttons', story: 'Disabled control', severity: 'normal' });

    await expect(buttons.disabled).toBeDisabled();
  });

  test('exposes the recorded button names and states to assistive tech', { tag: ['@regression', '@buttons'] }, async ({ buttons }) => {
    await meta({ feature: 'Buttons', story: 'Accessible names', severity: 'minor' });

    // Matches docs/brain/aria/buttons.yml
    await expect(buttons.root).toMatchAriaSnapshot(`
      - heading "Buttons" [level=2]
      - button "Primary Button"
      - button "Secondary Button"
      - button "Success Button"
      - button "Danger Button"
      - button "Disabled Button" [disabled]
    `);
  });
});
