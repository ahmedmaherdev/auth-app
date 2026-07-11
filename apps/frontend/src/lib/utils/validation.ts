export interface PasswordRule {
  label: string;
  test: (password: string) => boolean;
}

export const PASSWORD_RULES: PasswordRule[] = [
  { label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { label: 'One letter', test: (v) => /[A-Za-z]/.test(v) },
  { label: 'One number', test: (v) => /\d/.test(v) },
  { label: 'One special character', test: (v) => /[^A-Za-z0-9]/.test(v) },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value: string): string | undefined {
  if (!value.trim()) return 'Email is required';
  if (!EMAIL_REGEX.test(value)) return 'Enter a valid email address';
  return undefined;
}

export function validateName(value: string): string | undefined {
  if (value.trim().length < 3) return 'Name must be at least 3 characters';
  return undefined;
}

export function validatePassword(value: string): string | undefined {
  if (PASSWORD_RULES.some((rule) => !rule.test(value))) {
    return 'Password does not meet all requirements';
  }
  return undefined;
}

export function validateRequired(value: string, fieldLabel: string): string | undefined {
  if (!value.trim()) return `${fieldLabel} is required`;
  return undefined;
}
