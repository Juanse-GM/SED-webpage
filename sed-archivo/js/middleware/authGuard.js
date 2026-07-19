import { onAuthChange, getCurrentFirebaseUser } from '../services/authService.js';
import { getUserProfile } from '../services/userService.js';

let _currentProfile = null;
let _resolveQueue = [];
let _authResolved = false;

onAuthChange(async (profile) => {
  console.log('[authGuard] onAuthChange fired with profile:', profile?.role || null);
  _currentProfile = profile;

  if (!_authResolved) {
    if (profile === null) {
      console.log('[authGuard] Waiting for real profile (null ignored)');
      return;
    }
    console.log('[authGuard] Auth resolved, role:', profile.role);
    _authResolved = true;
    _resolveQueue.forEach(r => r(profile));
    _resolveQueue = [];
  }
});

export function getCurrentProfile() {
  return _currentProfile;
}

export function isLoggedIn() {
  return !!_currentProfile;
}

export function getRole() {
  return _currentProfile?.role || null;
}

export function isAdmin() {
  return _currentProfile?.role === 'admin';
}

export function isJournalist() {
  return _currentProfile?.role === 'journalist';
}

export function canEditNews() {
  return ['admin', 'journalist'].includes(_currentProfile?.role);
}

export async function waitForAuth() {
  if (_authResolved) return _currentProfile;
  return new Promise(resolve => {
    _resolveQueue.push(resolve);
  });
}

export async function requireAuth(redirectTo = 'login.html') {
  const profile = await waitForAuth();
  if (!profile) {
    const next = encodeURIComponent(window.location.href);
    window.location.href = `${redirectTo}?next=${next}`;
    return null;
  }
  return profile;
}

export async function requireRole(allowedRoles, redirectTo = 'login.html') {
  const profile = await requireAuth(redirectTo);
  if (!profile) return null;
  if (!allowedRoles.includes(profile.role)) {
    window.location.href = '../index.html';
    return null;
  }
  return profile;
}

export function canModerateComments() {
  return _currentProfile?.role === 'admin';
}

export function canManageRoles() {
  return _currentProfile?.role === 'admin';
}
