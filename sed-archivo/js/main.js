import { Animations }   from './animations.js';
import { Interactions } from './interactions.js';
import { onAuthChange, loginUser, registerFull, loginWithGoogle, logoutUser, sendPasswordReset } from './auth.js';
import { toFriendlyError } from './utils/errors.js';
import { validateEmail, validatePassword, validatePasswordMatch, validateUsername } from './utils/validators.js';

let isOpen      = false;
let isAnimating = false;

const FOLDER_CLOSED = './assets/CarpetaCerrada.png';
const FOLDER_OPEN   = './assets/CarpetaAbierta.png';

const folderContainer = document.getElementById('folder-container');
const folderImg       = document.getElementById('folder');
const assetsContainer = document.getElementById('assets-container');
const assetItems      = document.querySelectorAll('.asset-item');
const instruction     = document.getElementById('instruction');
const notification    = document.getElementById('notification');
const leftDeco        = document.querySelector('.left-deco');
const rightCta        = document.querySelector('.right-cta');

document.addEventListener('DOMContentLoaded', () => {
  Animations.initEntrance();
  setupFolder();
  setupAssets();
  setupAuth();

  if (new URLSearchParams(window.location.search).get('folder') === 'open') {
    handleFolderToggle();
  }
});

function setupFolder() {
  Interactions.bindFolderToggle(folderContainer, handleFolderToggle);
}

async function handleFolderToggle() {
  if (isAnimating) return;
  isAnimating = true;

  if (!isOpen) {
    if (leftDeco) leftDeco.style.opacity = '0';
    if (rightCta) rightCta.style.opacity = '0';
    await Animations.openFolder(folderContainer, folderImg, FOLDER_OPEN);
    Animations.showAssets(assetsContainer);
    if (instruction) instruction.classList.add('hidden');
    isOpen = true;
  } else {
    await Animations.hideAssets(assetsContainer);
    await Animations.closeFolder(folderContainer, folderImg, FOLDER_CLOSED);
    if (instruction) instruction.classList.remove('hidden');
    if (leftDeco) { leftDeco.classList.add('reappearing'); leftDeco.style.opacity = ''; }
    if (rightCta) { rightCta.classList.add('reappearing'); rightCta.style.opacity = ''; }
    setTimeout(() => {
      if (leftDeco) leftDeco.classList.remove('reappearing');
      if (rightCta) rightCta.classList.remove('reappearing');
    }, 1200);
    isOpen = false;
  }

  Interactions.updateFolderAria(folderContainer, isOpen);
  isAnimating = false;
}

function setupAssets() {
  Interactions.bindAssets(assetItems, handleNavigation);
}

function handleNavigation(route) {
  window.location.href = route;
}

function setupAuth() {
  const btnLogin     = document.getElementById('btn-login');
  const btnRegister  = document.getElementById('btn-register');
  const btnLogout    = document.getElementById('btn-logout');
  const modalLogin   = document.getElementById('modal-login');
  const modalReg     = document.getElementById('modal-register');
  const modalForgot  = document.getElementById('modal-forgot');
  const formLogin    = document.getElementById('form-login');
  const formReg      = document.getElementById('form-register');
  const formForgot   = document.getElementById('form-forgot');
  const adminLink    = document.getElementById('admin-link');

  btnLogin?.addEventListener('click', () => openModal(modalLogin));
  btnRegister?.addEventListener('click', () => openModal(modalReg));

  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => closeAllModals());
  });

  [modalLogin, modalReg, modalForgot].forEach(modal => {
    modal?.addEventListener('click', e => {
      if (e.target === modal) closeAllModals();
    });
  });

  document.getElementById('switch-to-register')?.addEventListener('click', () => {
    closeAllModals();
    openModal(modalReg);
  });

  document.getElementById('switch-to-login')?.addEventListener('click', () => {
    closeAllModals();
    openModal(modalLogin);
  });

  document.getElementById('switch-to-forgot')?.addEventListener('click', () => {
    closeAllModals();
    openModal(modalForgot);
  });

  document.getElementById('switch-to-login-from-forgot')?.addEventListener('click', () => {
    closeAllModals();
    openModal(modalLogin);
  });

  async function handleGoogleLogin() {
    try {
      await loginWithGoogle();
      closeAllModals();
      showNotification('Welcome');
    } catch (err) {
      showNotification(toFriendlyError(err).message, true);
    }
  }

  document.getElementById('btn-google-login')?.addEventListener('click', handleGoogleLogin);
  document.getElementById('btn-google-register')?.addEventListener('click', handleGoogleLogin);

  let loginSubmitting = false;
  formLogin?.addEventListener('submit', async e => {
    e.preventDefault();
    if (loginSubmitting) return;
    const email    = document.getElementById('login-email')?.value ?? '';
    const password = document.getElementById('login-password')?.value ?? '';
    const errEl    = document.getElementById('login-error');

    const emailResult = validateEmail(email);
    if (!emailResult.valid) { showFormError(errEl, emailResult.error); return; }
    if (!password)         { showFormError(errEl, 'Password is required'); return; }

    loginSubmitting = true;
    const btn = formLogin.querySelector('.btn-submit');
    if (btn) { btn.disabled = true; btn.textContent = 'Logging in...'; }

    try {
      await loginUser(email, password);
      closeAllModals();
      formLogin.reset();
      showNotification('Welcome back');
    } catch (err) {
      showFormError(errEl, toFriendlyError(err).message);
    } finally {
      loginSubmitting = false;
      if (btn) { btn.disabled = false; btn.textContent = 'Login'; }
    }
  });

  let regSubmitting = false;
  formReg?.addEventListener('submit', async e => {
    e.preventDefault();
    if (regSubmitting) return;

    const name      = document.getElementById('reg-name')?.value ?? '';
    const email     = document.getElementById('reg-email')?.value ?? '';
    const password  = document.getElementById('reg-password')?.value ?? '';
    const password2 = document.getElementById('reg-password2')?.value ?? '';
    const errEl     = document.getElementById('reg-error');
    const sucEl     = document.getElementById('reg-success');

    const nameResult = validateUsername(name);
    if (!nameResult.valid) { showFormError(errEl, nameResult.error); return; }

    const emailResult = validateEmail(email);
    if (!emailResult.valid) { showFormError(errEl, emailResult.error); return; }

    const passResult = validatePassword(password);
    if (!passResult.valid) { showFormError(errEl, passResult.error); return; }

    const matchResult = validatePasswordMatch(password, password2);
    if (!matchResult.valid) { showFormError(errEl, matchResult.error); return; }

    regSubmitting = true;
    const btn = formReg.querySelector('.btn-submit');
    if (btn) { btn.disabled = true; btn.textContent = 'Creating account...'; }

    try {
      await registerFull(email, password, name.trim());
      formReg.reset();
      if (sucEl) {
        sucEl.textContent = 'Account created! Check your email to verify.';
        sucEl.classList.add('visible');
      }
      setTimeout(() => {
        closeAllModals();
        showNotification('Account created! Check your email to verify.');
      }, 2000);
    } catch (err) {
      showFormError(errEl, toFriendlyError(err).message);
    } finally {
      regSubmitting = false;
      if (btn) { btn.disabled = false; btn.textContent = 'Create account'; }
    }
  });

  let forgotSubmitting = false;
  formForgot?.addEventListener('submit', async e => {
    e.preventDefault();
    if (forgotSubmitting) return;
    const email = document.getElementById('forgot-email')?.value ?? '';
    const errEl = document.getElementById('forgot-error');

    const emailResult = validateEmail(email);
    if (!emailResult.valid) { showFormError(errEl, emailResult.error); return; }

    forgotSubmitting = true;
    const btn = formForgot.querySelector('.btn-submit');
    if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }

    try {
      await sendPasswordReset(email);
      closeAllModals();
      formForgot.reset();
      showNotification('Reset link sent. Check your email.');
    } catch (err) {
      showFormError(errEl, toFriendlyError(err).message);
    } finally {
      forgotSubmitting = false;
      if (btn) { btn.disabled = false; btn.textContent = 'Send reset link'; }
    }
  });

  btnLogout?.addEventListener('click', async () => {
    await logoutUser();
  });

  const userStatus = document.getElementById('user-status');

  onAuthChange(user => {
    if (user) {
      if (btnLogin)    btnLogin.style.display    = 'none';
      if (btnRegister) btnRegister.style.display = 'none';
      if (btnLogout)   btnLogout.style.display   = 'inline-block';
      if (userStatus)  userStatus.textContent    = user.name;

      if (adminLink) {
        adminLink.classList.toggle('visible', user.role === 'admin');
        adminLink.onclick = () => { window.location.href = 'admin/index.html'; };
      }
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
  modal.querySelectorAll('.form-error, .form-success').forEach(el => {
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

export function showNotification(msg, isError = false) {
  if (!notification) return;
  notification.textContent = msg;
  notification.className   = `notification${isError ? ' error' : ''} show`;
  clearTimeout(notification._timer);
  notification._timer = setTimeout(() => {
    notification.className = 'notification';
  }, 2800);
}
