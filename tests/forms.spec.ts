import { test, expect } from '../fixtures/base.fixture';
import { meta } from '../helpers/meta';
import { invalidEmailUser, underageUser, validUser } from '../data/registration';

// Expected texts come from docs/brain/BEHAVIOUR.md (Forms).
test.describe('Registration form', () => {
  test('accepts a valid registration and clears the form', { tag: ['@smoke', '@forms'] }, async ({ forms }) => {
    await meta({ feature: 'Forms', story: 'Successful registration', severity: 'critical' });

    await forms.registerWith(validUser);

    await expect(forms.feedback).toHaveText('Registration successful! (demo)');
    await expect.soft(forms.feedback).toHaveClass(/\bsuccess\b/);
    await expect.soft(forms.fullName).toHaveValue('');
    await expect.soft(forms.email).toHaveValue('');
    await expect.soft(forms.age).toHaveValue('');
    await expect.soft(forms.phone).toHaveValue('');
  });

  test('lists every missing required field when submitted empty', { tag: ['@regression', '@forms'] }, async ({ forms }) => {
    await meta({ feature: 'Forms', story: 'Empty submission', severity: 'normal' });

    await forms.submit();

    await expect(forms.feedback).toHaveText('Name must be at least 2 characters | Invalid email format | Age must be between 18 and 99');
    await expect.soft(forms.feedback).toHaveClass(/\berror\b/);
  });

  test('rejects a malformed email and keeps the typed values', { tag: ['@regression', '@forms'] }, async ({ forms }) => {
    await meta({ feature: 'Forms', story: 'Email validation', severity: 'normal' });

    await forms.registerWith(invalidEmailUser);

    await expect(forms.feedback).toHaveText('Invalid email format');
    await expect.soft(forms.feedback).toHaveClass(/\berror\b/);
    await expect.soft(forms.fullName).toHaveValue(invalidEmailUser.fullName);
    await expect.soft(forms.email).toHaveValue(invalidEmailUser.email);
    await expect.soft(forms.age).toHaveValue(String(invalidEmailUser.age));
    await expect.soft(forms.phone).toHaveValue(invalidEmailUser.phone);
  });

  test('rejects an applicant younger than 18 and keeps the typed values', { tag: ['@regression', '@forms'] }, async ({ forms }) => {
    await meta({ feature: 'Forms', story: 'Age validation', severity: 'normal' });

    await forms.registerWith(underageUser);

    await expect(forms.feedback).toHaveText('Age must be between 18 and 99');
    await expect.soft(forms.feedback).toHaveClass(/\berror\b/);
    await expect.soft(forms.fullName).toHaveValue(underageUser.fullName);
    await expect.soft(forms.age).toHaveValue(String(underageUser.age));
  });
});
