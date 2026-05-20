/**
 * admin.js
 * Panel de administración: usuarios, roles, estadísticas.
 */

import {
  collection, getDocs, query, orderBy, where, getCountFromServer,
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';

import { db }            from './firebase-config.js';
import { waitForAuth }   from './auth.js';
import { setUserRole, getAllUsers } from './role-manager.js';
import { isAdmin }       from './permissions.js';

/**
 * Carga todos los usuarios y los renderiza en la tabla.
 * @param {string} searchTerm - Filtro por nombre o email
 * @returns {Promise<Array>}
 */
export async function loadUsers(searchTerm = '') {
  if (!isAdmin()) throw new Error('Acceso denegado');
  const users = await getAllUsers();

  if (!searchTerm) return users;

  const term = searchTerm.toLowerCase();
  return users.filter(u =>
    u.name?.toLowerCase().includes(term) ||
    u.email?.toLowerCase().includes(term)
  );
}

/**
 * Actualiza el rol de un usuario y refresca la UI.
 * @param {string} uid
 * @param {string} newRole
 */
export async function updateUserRole(uid, newRole) {
  await setUserRole(uid, newRole);
}

/**
 * Estadísticas básicas para el panel.
 * @returns {Promise<{totalUsers, admins, journalists, users, totalArticles, totalComments}>}
 */
export async function getStats() {
  if (!isAdmin()) throw new Error('Acceso denegado');

  const [
    allUsers,
    articlesSnap,
    commentsSnap,
  ] = await Promise.all([
    getAllUsers(),
    getCountFromServer(collection(db, 'newspaper_pages')),
    getCountFromServer(collection(db, 'comments')),
  ]);

  return {
    totalUsers:     allUsers.length,
    admins:         allUsers.filter(u => u.role === 'admin').length,
    journalists:    allUsers.filter(u => u.role === 'journalist').length,
    regularUsers:   allUsers.filter(u => u.role === 'user').length,
    totalArticles:  articlesSnap.data().count,
    totalComments:  commentsSnap.data().count,
  };
}
