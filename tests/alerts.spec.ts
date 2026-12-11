import { test, expect } from '../fixtures/base.fixture';
import { meta } from '../helpers/meta';

// Texts and modal behaviour come from docs/brain/BEHAVIOUR.md (Alerts & Modals).
test.describe('Alerts & Modals', () => {
  test('shows the four alert messages', { tag: ['@smoke', '@alerts'] }, async ({ alerts }) => {
    await meta({ feature: 'Alerts & Modals', story: 'Alert messages', severity: 'critical' });

    await expect.soft(alerts.alert('success')).toHaveText('Success! This is a success alert message.');
    await expect.soft(alerts.alert('warning')).toHaveText('Warning! This is a warning alert message.');
    await expect.soft(alerts.alert('error')).toHaveText('Error! This is an error alert message.');
    await expect.soft(alerts.alert('info')).toHaveText('Info! This is an informational alert message.');
  });

  test('opens the test modal with its title and message', { tag: ['@regression', '@alerts'] }, async ({ alerts }) => {
    await meta({ feature: 'Alerts & Modals', story: 'Open modal', severity: 'normal' });
    await expect(alerts.modal).toBeHidden();

    await alerts.openModal();

    await expect(alerts.modal).toBeVisible();
    await expect.soft(alerts.modalHeading).toHaveText('Test Modal Window');
    await expect.soft(alerts.modal).toContainText('This is a modal dialog for testing purposes.');
  });

  test('closes the modal with Cancel and with ×', { tag: ['@regression', '@alerts'] }, async ({ alerts }) => {
    await meta({ feature: 'Alerts & Modals', story: 'Dismiss modal', severity: 'normal' });

    await alerts.openModal();
    await expect(alerts.modal).toBeVisible();
    await alerts.cancelModal();
    await expect(alerts.modal).toBeHidden();

    await alerts.openModal();
    await expect(alerts.modal).toBeVisible();
    await alerts.closeModal();
    await expect(alerts.modal).toBeHidden();
  });

  test('closes the modal with Confirm', { tag: ['@regression', '@alerts'] }, async ({ alerts }) => {
    // SUSPECTED BUG: the brain run (docs/brain/BEHAVIOUR.md) records that clicking Confirm causes no DOM change
    // and the modal stays open, while Cancel and × close it. Expected per CLAUDE.md §14: Confirm closes it.
    await meta({ feature: 'Alerts & Modals', story: 'Confirm modal', severity: 'normal' });
    test.fail(true, 'Suspected bug: Confirm does not close the modal (see docs/RUN_REPORT.md, Suspected bugs)');

    await alerts.openModal();
    await expect(alerts.modal).toBeVisible();
    await alerts.confirmModal();

    await expect(alerts.modal).toBeHidden();
  });
});
