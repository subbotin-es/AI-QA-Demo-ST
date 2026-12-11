import { test, expect } from '../fixtures/base.fixture';
import { meta } from '../helpers/meta';

// Initial states and toggling come from docs/brain/BEHAVIOUR.md (Checkboxes & Radio Buttons).
test.describe('Checkboxes & Radio Buttons', () => {
  test('starts with Option 3 checked, Option 4 disabled and "No" selected', { tag: ['@smoke', '@checkboxes'] }, async ({ checkboxes }) => {
    await meta({ feature: 'Checkboxes & Radios', story: 'Initial state', severity: 'critical' });

    await expect.soft(checkboxes.option('Option 1')).not.toBeChecked();
    await expect.soft(checkboxes.option('Option 2')).not.toBeChecked();
    await expect.soft(checkboxes.option('Option 3 (Checked)')).toBeChecked();
    await expect.soft(checkboxes.option('Option 4 (Disabled)')).toBeDisabled();
    await expect.soft(checkboxes.option('Option 4 (Disabled)')).not.toBeChecked();
    await expect.soft(checkboxes.radio('Yes')).not.toBeChecked();
    await expect.soft(checkboxes.radio('No')).toBeChecked();
    await expect.soft(checkboxes.radio('Maybe')).not.toBeChecked();
  });

  test('toggles an enabled option on and off', { tag: ['@regression', '@checkboxes'] }, async ({ checkboxes }) => {
    await meta({ feature: 'Checkboxes & Radios', story: 'Checkbox toggle', severity: 'normal' });
    const option = checkboxes.option('Option 1');
    const startedChecked = await option.isChecked(); // read, do not assume

    await checkboxes.toggle('Option 1');
    await expect(option).toBeChecked({ checked: !startedChecked });

    await checkboxes.toggle('Option 1');
    await expect(option).toBeChecked({ checked: startedChecked });
  });

  test('keeps exactly one radio answer selected', { tag: ['@regression', '@checkboxes'] }, async ({ checkboxes }) => {
    await meta({ feature: 'Checkboxes & Radios', story: 'Radio exclusivity', severity: 'normal' });

    await checkboxes.choose('Yes');
    await expect.soft(checkboxes.radio('Yes')).toBeChecked();
    await expect.soft(checkboxes.radio('No')).not.toBeChecked();
    await expect.soft(checkboxes.radio('Maybe')).not.toBeChecked();

    await checkboxes.choose('Maybe');
    await expect.soft(checkboxes.radio('Yes')).not.toBeChecked();
    await expect.soft(checkboxes.radio('No')).not.toBeChecked();
    await expect.soft(checkboxes.radio('Maybe')).toBeChecked();
  });
});
