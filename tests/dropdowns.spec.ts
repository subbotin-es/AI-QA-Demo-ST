import { test, expect } from '../fixtures/base.fixture';
import { meta } from '../helpers/meta';

// Option values ("canada", "uk", "programming", "testing") come from docs/brain/BEHAVIOUR.md (Dropdowns).
test.describe('Dropdowns', () => {
  test('reflects the chosen country', { tag: ['@smoke', '@dropdowns'] }, async ({ dropdowns }) => {
    await meta({ feature: 'Dropdowns', story: 'Single select', severity: 'critical' });
    await expect(dropdowns.country).toHaveValue(''); // placeholder "-- Select a country --"

    await dropdowns.selectCountry('Canada');

    await expect.soft(dropdowns.country).toHaveValue('canada');
    await expect.soft.poll(() => dropdowns.selectedCountry()).toBe('Canada');
  });

  test('replaces the country when another is chosen', { tag: ['@regression', '@dropdowns'] }, async ({ dropdowns }) => {
    await meta({ feature: 'Dropdowns', story: 'Single select change', severity: 'normal' });

    await expect(dropdowns.country).toHaveValue(''); // read the start, do not assume
    await dropdowns.selectCountry('Canada');
    await expect(dropdowns.country).toHaveValue('canada');

    await dropdowns.selectCountry('United Kingdom');

    await expect.soft(dropdowns.country).toHaveValue('uk');
    await expect.soft.poll(() => dropdowns.selectedCountry()).toBe('United Kingdom');
  });

  test('keeps several interests selected at once', { tag: ['@regression', '@dropdowns'] }, async ({ dropdowns }) => {
    await meta({ feature: 'Dropdowns', story: 'Multi select', severity: 'normal' });
    await expect.poll(() => dropdowns.selectedInterests()).toEqual([]); // read the start, do not assume

    await dropdowns.selectInterests(['Programming', 'Testing']);

    await expect.soft(dropdowns.interests).toHaveValues(['programming', 'testing']);
    await expect.soft.poll(() => dropdowns.selectedInterests()).toEqual(['Programming', 'Testing']);
  });
});
