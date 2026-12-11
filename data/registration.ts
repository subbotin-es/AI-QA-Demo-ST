// Synthetic registration data — never real people.
import type { RegistrationForm } from '../types';

export const validUser: RegistrationForm = {
  fullName: 'Test User',
  email: 'test.user@example.com',
  age: 30,
  phone: '+10000000000',
};

export const invalidEmailUser: RegistrationForm = { ...validUser, email: 'not-an-email' };
export const underageUser: RegistrationForm = { ...validUser, age: 17 };
