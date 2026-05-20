/**
 * ui-auth.js
 * Actualiza la UI de navegación según el estado de autenticación.
 * Importar en todas las páginas que necesiten mostrar estado de usuario.
 */

import { onAuthChange, logoutUser } from './auth.js';
import { isAdmin, canEditNews }     from './permissions.js';

/**
 * Inicializa el componente de navegación de auth.
 * Busca en el DOM los elementos con IDs estándar y los actualiza.
 */
export function initAuthUI() {
  onAuthChange((profile) => {
    updateNavigation(profile);
  });
}

/**
 * Actualiza todos los elementos de navegación según el perfil.
 * @param {object|null} profile
 */
export function updateNavigation(profile) {
  // Botones de login/register
  const btnLogin    = document.getElementById('btn-login');
  const btnRegister = document.getElementById('btn-register');
  const btnLogout   = document.getElementById('btn-logout');
  const userMenu    = document.getElementById('user-menu');
  const userStatus  = document.getElementById('user-status');
  const adminLink   = document.getElementById('admin-link');
  const editorLink  = document.getElementById('editor-link');

  if (profile) {
    showLogoutButton(btnLogin, btnRegister, btnLogout);
    showUserMenu(userMenu, userStatus, profile);
    if (adminLink)  adminLink.classList.toggle('visible', isAdmin());
    if (editorLink) editorLink.classList.toggle('visible', canEditNews());
  } else {
    showLoginButton(btnLogin, btnRegister, btnLogout);
    hideUserMenu(userMenu, userStatus);
    if (adminLink)  adminLink.classList.remove('visible');
    if (editorLink) editorLink.classList.remove('visible');
  }
}

export function showLoginButton(btnLogin, btnRegister, btnLogout) {
  if (btnLogin)    { btnLogin.style.display    = 'inline-block'; }
  if (btnRegister) { btnRegister.style.display = 'inline-block'; }
  if (btnLogout)   { btnLogout.style.display   = 'none'; }
}

export function showLogoutButton(btnLogin, btnRegister, btnLogout) {
  if (btnLogin)    { btnLogin.style.display    = 'none'; }
  if (btnRegister) { btnRegister.style.display = 'none'; }
  if (btnLogout)   { btnLogout.style.display   = 'inline-block'; }
}

export function showUserMenu(userMenu, userStatus, profile) {
  if (!profile) return;
  const roleLabel = { admin: 'Admin', journalist: 'Redactor', user: 'Lector' }[profile.role] || profile.role;
  if (userStatus) {
    userStatus.innerHTML = `
      ${profile.name || profile.email}
      <span class="role-badge ${profile.role}">${roleLabel}</span>
    `;
  }
  if (userMenu) userMenu.style.display = 'flex';
}

export function hideUserMenu(userMenu, userStatus) {
  if (userStatus) userStatus.innerHTML = '';
  if (userMenu)   userMenu.style.display = 'none';
}

/**
 * Bind logout button (call once per page).
 */
export function bindLogout(btnId = 'btn-logout') {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.addEventListener('click', async () => {
    await logoutUser();
    window.location.href = '/index.html';
  });
}

/**
 * Protege una página: redirige si el usuario no tiene el rol requerido.
 * Espera a que Firebase Auth resuelva antes de decidir.
 * @param {string[]} allowedRoles
 * @param {string} redirectTo
 */
export async function protectPage(allowedRoles, redirectTo = '/pages/login.html') {
  const { waitForAuth } = await import('./auth.js');
  const profile = await waitForAuth();

  if (!profile || !allowedRoles.includes(profile.role)) {
    window.location.href = redirectTo;
    return false;
  }
  return true;
}
