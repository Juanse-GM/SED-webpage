/**
 * auth.js — Autenticación local sin base de datos.
 * Admin quemado en código. Usuarios se identifican solo con nombre.
 * Estado persistido en localStorage.
 */

const ADMIN = {
  email:    'admin@sed.com',
  password: 'admin123',
  name:     'Director',
  role:     'admin',
};

const STORAGE_KEY = 'sed_user';
let _listeners = [];

function _get() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); }
  catch { return null; }
}

function _notify() {
  const user = _get();
  _listeners.forEach(fn => fn(user));
}

export function getCurrentUser() {
  return _get();
}

/** Solo para el admin quemado. Lanza error si las credenciales no coinciden. */
export function loginUser(email, password) {
  if (
    email.trim().toLowerCase() === ADMIN.email &&
    password === ADMIN.password
  ) {
    const user = { name: ADMIN.name, role: ADMIN.role };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    _notify();
    return user;
  }
  throw new Error('Credenciales incorrectas');
}

/** Registro público: solo requiere nombre. */
export function registerUser(name) {
  const trimmed = name?.trim();
  if (!trimmed) throw new Error('El nombre es requerido');
  const user = { name: trimmed, role: 'user' };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  _notify();
  return user;
}

export function logoutUser() {
  localStorage.removeItem(STORAGE_KEY);
  _notify();
}

export function onAuthChange(fn) {
  _listeners.push(fn);
  fn(_get());
  return () => { _listeners = _listeners.filter(f => f !== fn); };
}

export function waitForAuth() {
  return Promise.resolve(_get());
}
