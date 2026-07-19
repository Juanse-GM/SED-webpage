import { ref, get } from "firebase/database";
import { db } from '../firebase-config.js';
import { isAdmin } from './middleware/authGuard.js';
import { getAllUsers, setUserRole, deleteUser as rmDeleteUser } from './role-manager.js';

export async function loadUsers(searchTerm = '') {
  if (!isAdmin()) throw new Error('Access denied');
  const users = await getAllUsers();

  if (!searchTerm) return users;

  const term = searchTerm.toLowerCase();
  return users.filter(u =>
    u.name?.toLowerCase().includes(term) ||
    u.email?.toLowerCase().includes(term)
  );
}

export async function updateUserRole(uid, newRole) {
  await setUserRole(uid, newRole);
}

export async function deleteUser(uid) {
  await rmDeleteUser(uid);
}

export async function getStats() {
  if (!isAdmin()) throw new Error('Access denied');

  const allUsers = await getAllUsers();

  const articlesSnap = await get(ref(db, 'newspaper_pages'));
  const commentsSnap = await get(ref(db, 'comments'));

  const articlesCount = articlesSnap.exists() ? Object.keys(articlesSnap.val()).length : 0;
  const commentsCount = commentsSnap.exists() ? Object.keys(commentsSnap.val()).length : 0;

  return {
    totalUsers:     allUsers.length,
    admins:         allUsers.filter(u => u.role === 'admin').length,
    journalists:    allUsers.filter(u => u.role === 'journalist').length,
    regularUsers:   allUsers.filter(u => u.role === 'user').length,
    totalArticles:  articlesCount,
    totalComments:  commentsCount,
  };
}
