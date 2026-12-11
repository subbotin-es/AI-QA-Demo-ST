// helpers/meta.ts — the only file that imports the Allure runtime API
import * as allure from 'allure-js-commons';
import type { TestMeta } from '../types';

export async function meta({ feature, story, severity }: TestMeta): Promise<void> {
  await allure.feature(feature);
  await allure.story(story);
  await allure.severity(severity);
}
