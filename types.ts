// types.ts — literals adjusted to what docs/brain/ records

export type SectionAnchor =
  | 'buttons' | 'forms' | 'inputs' | 'checkboxes' | 'dropdowns' | 'tables'
  | 'alerts' | 'links' | 'images' | 'dynamic-visibility' | 'async-buttons'
  | 'iframes' | 'drag-drop';

export type AsyncAction = 'Submit Order' | 'Delete Record' | 'Reset All';
export type AsyncButtonState = 'idle' | 'loading' | 'success' | 'error'; // data-state values in docs/brain/BEHAVIOUR.md

export interface RegistrationForm {
  fullName: string;
  email: string;
  age: number;
  phone: string;
}

export interface TableRow {
  id: string;
  name: string;
  email: string;
  status: 'Active' | 'Inactive';
}

export type Country = 'United States' | 'Canada' | 'United Kingdom' | 'Australia' | 'Other';
export type Interest = 'Programming' | 'Testing' | 'Design' | 'Marketing';

export type Severity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';
export interface TestMeta {
  feature: string;
  story: string;
  severity: Severity;
}
