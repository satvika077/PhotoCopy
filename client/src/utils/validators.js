/**
 * Client-side validation helpers for forms.
 */

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhone(phone) {
  // Indian mobile: 10 digits, optionally with +91 prefix
  return /^(\+91[\s-]?)?[6-9]\d{9}$/.test(phone.replace(/\s/g, ''));
}

export function isStrongPassword(password) {
  // Minimum 8 chars, at least one letter and one number
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

/**
 * Validates a registration form.
 * @returns {{ valid: boolean, errors: object }}
 */
export function validateRegisterForm({ displayName, email, password, confirmPassword, role }) {
  const errors = {};

  if (!displayName || displayName.trim().length < 2)
    errors.displayName = 'Name must be at least 2 characters';

  if (!email || !isValidEmail(email))
    errors.email = 'Enter a valid email address';

  if (!password || !isStrongPassword(password))
    errors.password = 'Password must be at least 8 characters and include a letter and a number';

  if (password !== confirmPassword)
    errors.confirmPassword = 'Passwords do not match';

  if (!role || !['customer', 'shop_owner'].includes(role))
    errors.role = 'Please select an account type';

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Validates the print configuration step.
 */
export function validatePrintConfig({ copies, pages }) {
  const errors = {};
  if (!copies || copies < 1 || copies > 100)
    errors.copies = 'Copies must be between 1 and 100';
  if (!pages || pages < 1 || pages > 500)
    errors.pages = 'Page count must be between 1 and 500';
  return { valid: Object.keys(errors).length === 0, errors };
}
