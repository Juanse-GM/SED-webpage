/**
 * permissions.js
 * Helpers booleanos de permisos basados en el perfil actual.
 */

import { getCurrentUser } from './auth.js';

export function getRole() {
  return getCurrentUser()?.role || null;
}

export function isLoggedIn()          { return !!getCurrentUser(); }
export function isAdmin()             { return getRole() === 'admin'; }
export function isJournalist()        { return getRole() === 'journalist'; }
export function isUser()              { return getRole() === 'user'; }

/** admin + journalist pueden editar noticias */
export function canEditNews()         { return ['admin','journalist'].includes(getRole()); }

/** Solo admin puede moderar (eliminar) comentarios de otros */
export function canModerateComments() { return isAdmin(); }

/** Solo admin puede gestionar roles */
export function canManageRoles()      { return isAdmin(); }

/** Redirige a login si el usuario no tiene el rol requerido */
export function requireRole(roles = [], redirectTo = '/pages/login.html') {
  const role = getRole();
  if (!role || !roles.includes(role)) {
    window.location.href = redirectTo;
    return false;
  }
  return true;
}
