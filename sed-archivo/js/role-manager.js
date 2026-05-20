/**
 * role-manager.js
 * Lectura y escritura de roles en Firestore.
 * Solo admin puede llamar setUserRole (reforzado en Firestore Rules).
 */

import {
  doc, getDoc, updateDoc, collection, getDocs, query, orderBy,
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';

import { db } from './firebase-config.js';
import { getCurrentUser } from './auth.js';

/**
 * Obtiene el rol de un usuario por uid.
 * @param {string} uid
 * @returns {Promise<string>} 'admin' | 'journalist' | 'user'
 */
export async function getUserRole(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data().role || 'user') : 'user';
}

/**
 * Cambia el rol de un usuario. Solo admin puede hacerlo.
 * @param {string} uid
 * @param {'admin'|'journalist'|'user'} newRole
 */
export async function setUserRole(uid, newRole) {
  const me = getCurrentUser();
  if (!me || me.role !== 'admin') throw new Error('Sin permiso para cambiar roles');

  const validRoles = ['admin', 'journalist', 'user'];
  if (!validRoles.includes(newRole)) throw new Error('Rol inválido');

  await updateDoc(doc(db, 'users', uid), { role: newRole });
}

/**
 * Obtiene todos los usuarios (solo admin).
 * @returns {Promise<Array>}
 */
export async function getAllUsers() {
  const me = getCurrentUser();
  if (!me || me.role !== 'admin') throw new Error('Sin permiso');

  const q    = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Obtiene un usuario por uid.
 * @param {string} uid
 */
export async function getUserById(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}
