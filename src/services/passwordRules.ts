export const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'An uppercase letter (A-Z)', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'A lowercase letter (a-z)', test: (p: string) => /[a-z]/.test(p) },
  { label: 'A number (0-9)', test: (p: string) => /[0-9]/.test(p) },
  { label: 'A special character (for example ! ? # $ %)', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];
export const passwordStrongEnough = (p: string) => PASSWORD_RULES.every((r) => r.test(p));