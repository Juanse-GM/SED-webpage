/**
 * main.js
 * Orquestador de la landing page interactiva.
 * Maneja la carpeta, los assets y la autenticación local.
 */

import { Animations }   from './animations.js';
import { Interactions } from './interactions.js';
import { onAuthChange, loginUser, registerUser, logoutUser } from './auth.js';

// ── Estado ─────────────────────────────────────────────────────
let isOpen      = false;
let isAnimating = false;

// ── Rutas de imágenes ───────────────────────────────────────────
const FOLDER_CLOSED = './assets/CarpetaCerrada.png';
const FOLDER_OPEN   = './assets/CarpetaAbierta.png';

// ── DOM refs ────────────────────────────────────────────────────
const folderContainer = document.getElementById('folder-container');
const folderImg       = document.getElementById('folder');
const assetsContainer = document.getElementById('assets-container');
const assetItems      = document.querySelectorAll('.asset-item');
const instruction     = document.getElementById('instruction');
const notification    = document.getElementById('notification');

// ── Init ────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  Animations.initEntrance();
  setupFolder();
  setupAssets();
  setupAuth();
});

// ── Carpeta ─────────────────────────────────────────────────────
function setupFolder() {
  Interactions.bindFolderToggle(folderContainer, handleFolderToggle);
}

async function handleFolderToggle() {
  if (isAnimating) return;
  isAnimating = true;

  if (!isOpen) {
    await Animations.openFolder(folderContainer, folderImg, FOLDER_OPEN);
    Animations.showAssets(assetsContainer);
    if (instruction) instruction.classList.add('hidden');
    isOpen = true;
  } else {
    await Animations.hideAssets(assetsContainer);
    await Animations.closeFolder(folderContainer, folderImg, FOLDER_CLOSED);
    if (instruction) instruction.classList.remove('hidden');
    isOpen = false;
  }

  Interactions.updateFolderAria(folderContainer, isOpen);
  isAnimating = false;
}

// ── Assets ──────────────────────────────────────────────────────
function setupAssets() {
  Interactions.bindAssets(assetItems, handleNavigation);
}

function handleNavigation(route) {
  window.location.href = route;
}

// ── Auth ─────────────────────────────────────────────────────────
function setupAuth() {
  const btnLogin     = document.getElementById('btn-login');
  const btnRegister  = document.getElementById('btn-register');
  const btnLogout    = document.getElementById('btn-logout');
  const modalLogin   = document.getElementById('modal-login');
  const modalReg     = document.getElementById('modal-register');
  const formLogin    = document.getElementById('form-login');
  const formReg      = document.getElementById('form-register');
  const adminLink    = document.getElementById('admin-link');

  // Abrir modales
  btnLogin?.addEventListener('click', () => openModal(modalLogin));
  btnRegister?.addEventListener('click', () => openModal(modalReg));

  // Cerrar modales (botón ×)
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => closeAllModals());
  });

  // Cerrar al hacer click en el overlay
  [modalLogin, modalReg].forEach(modal => {
    modal?.addEventListener('click', e => {
      if (e.target === modal) closeAllModals();
    });
  });

  // Switch entre modales
  document.getElementById('switch-to-register')?.addEventListener('click', () => {
    closeAllModals();
    openModal(modalReg);
  });
  document.getElementById('switch-to-login')?.addEventListener('click', () => {
    closeAllModals();
    openModal(modalLogin);
  });

  // Submit login (admin)
  formLogin?.addEventListener('submit', async e => {
    e.preventDefault();
    const email    = document.getElementById('login-email')?.value ?? '';
    const password = document.getElementById('login-password')?.value ?? '';
    const errEl    = document.getElementById('login-error');
    try {
      loginUser(email, password);
      closeAllModals();
      formLogin.reset();
    } catch (err) {
      showFormError(errEl, err.message);
    }
  });

  // Submit registro (solo nombre)
  formReg?.addEventListener('submit', e => {
    e.preventDefault();
    const name  = document.getElementById('reg-name')?.value ?? '';
    const errEl = document.getElementById('reg-error');
    try {
      registerUser(name);
      closeAllModals();
      formReg.reset();
    } catch (err) {
      showFormError(errEl, err.message);
    }
  });

  // Logout
  btnLogout?.addEventListener('click', () => {
    logoutUser();
  });

  const userStatus = document.getElementById('user-status');

  // Reactivo al estado de auth
  onAuthChange(user => {
    if (user) {
      if (btnLogin)    btnLogin.style.display    = 'none';
      if (btnRegister) btnRegister.style.display = 'none';
      if (btnLogout)   btnLogout.style.display   = 'inline-block';
      if (userStatus)  userStatus.textContent    = user.name;

      if (adminLink) adminLink.classList.toggle('visible', user.role === 'admin');
    } else {
      if (btnLogin)    btnLogin.style.display    = 'inline-block';
      if (btnRegister) btnRegister.style.display = 'inline-block';
      if (btnLogout)   btnLogout.style.display   = 'none';
      if (userStatus)  userStatus.textContent    = '';

      if (adminLink) adminLink.classList.remove('visible');
    }
  });
}

function openModal(modal) {
  if (!modal) return;
  modal.querySelectorAll('.form-error').forEach(el => {
    el.textContent = '';
    el.classList.remove('visible');
  });
  modal.classList.add('active');
}

function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
}

function showFormError(el, msg) {
  if (!el) return;
  el.textContent = msg;
  el.classList.add('visible');
}

// ── Notification toast (usado por otros módulos) ─────────────────
export function showNotification(msg, isError = false) {
  if (!notification) return;
  notification.textContent = msg;
  notification.className   = `notification${isError ? ' error' : ''} show`;
  clearTimeout(notification._timer);
  notification._timer = setTimeout(() => {
    notification.className = 'notification';
  }, 2800);
}
