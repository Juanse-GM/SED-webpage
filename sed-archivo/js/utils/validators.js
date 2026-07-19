const EMAIL_REGEX     = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX  = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+={}[\]|:;"'<>,.?/~`]).{8,}$/;
const USERNAME_REGEX  = /^[a-zA-Z0-9À-ÿ\s'-]{2,50}$/;

export function validateEmail(email) {
  if (!email || !email.trim())           return { valid: false, error: 'Email is required' };
  if (!EMAIL_REGEX.test(email.trim()))   return { valid: false, error: 'Invalid email format' };
  return { valid: true, error: null };
}

export function validatePassword(password) {
  if (!password)                                      return { valid: false, error: 'Password is required' };
  if (password.length < 8)                            return { valid: false, error: 'Minimum 8 characters' };
  if (!/[a-z]/.test(password))                        return { valid: false, error: 'Must contain a lowercase letter' };
  if (!/[A-Z]/.test(password))                        return { valid: false, error: 'Must contain an uppercase letter' };
  if (!/\d/.test(password))                           return { valid: false, error: 'Must contain a number' };
  if (!/[!@#$%^&*()_\-+={}[\]|:;"'<>,.?/~`]/.test(password)) return { valid: false, error: 'Must contain a special character' };
  return { valid: true, error: null };
}

export function validateUsername(username) {
  if (!username || !username.trim())                  return { valid: false, error: 'Name is required' };
  const trimmed = username.trim();
  if (trimmed.length < 2)                             return { valid: false, error: 'Name must be at least 2 characters' };
  if (trimmed.length > 50)                            return { valid: false, error: 'Name must be 50 characters or less' };
  if (!USERNAME_REGEX.test(trimmed))                  return { valid: false, error: 'Name contains invalid characters' };
  return { valid: true, error: null };
}

export function validatePasswordMatch(password, confirmation) {
  if (password !== confirmation)                      return { valid: false, error: 'Passwords do not match' };
  return { valid: true, error: null };
}

export function sanitizeString(value) {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/[<>]/g, '');
}
