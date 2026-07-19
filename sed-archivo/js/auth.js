import {
  registerWithEmail,
  loginWithEmail,
  loginWithGoogle,
  logout,
  sendPasswordReset,
  sendVerificationEmail,
  onAuthChange,
} from './services/authService.js';

export { onAuthChange } from './services/authService.js';
export { sendPasswordReset } from './services/authService.js';
export { sendVerificationEmail } from './services/authService.js';
export { loginWithGoogle } from './services/authService.js';

import { getCurrentProfile, waitForAuth } from './middleware/authGuard.js';

export { getCurrentProfile, waitForAuth };

export function getCurrentUser() {
  return getCurrentProfile();
}

export async function registerUser(email, name) {
  const password = 'TemporalPass1!';
  const result = await registerWithEmail(email, password, name);
  return result;
}

export async function registerFull(email, password, name) {
  return registerWithEmail(email, password, name);
}

export async function loginUser(email, password) {
  return loginWithEmail(email, password);
}

export async function logoutUser() {
  await logout();
}


