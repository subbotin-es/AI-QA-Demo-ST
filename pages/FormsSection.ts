import type { Locator, Page } from '@playwright/test';
import { step } from '../helpers/step';
import type { RegistrationForm } from '../types';

/** #forms — "Registration Form"; locators from docs/brain/LOCATORS.md. */
export class FormsSection {
  readonly root: Locator;
  readonly fullName: Locator;
  readonly email: Locator;
  readonly age: Locator;
  readonly phone: Locator;
  readonly register: Locator;
  readonly feedback: Locator;

  constructor(readonly page: Page) {
    this.root = page.locator('#forms');
    this.fullName = this.root.getByLabel('Full Name:');
    this.email = this.root.getByLabel('Email:');
    this.age = this.root.getByLabel('Age:');
    this.phone = this.root.getByLabel('Phone:');
    this.register = this.root.getByRole('button', { name: 'Register' });
    this.feedback = this.root.locator('#reg-feedback');
  }

  @step('Fill registration form')
  async fill(data: RegistrationForm): Promise<void> {
    await this.fullName.fill(data.fullName);
    await this.email.fill(data.email);
    await this.age.fill(String(data.age));
    await this.phone.fill(data.phone);
  }

  @step('Submit registration form')
  async submit(): Promise<void> {
    await this.register.click();
  }

  @step('Register with data')
  async registerWith(data: RegistrationForm): Promise<void> {
    await this.fill(data);
    await this.submit();
  }
}
