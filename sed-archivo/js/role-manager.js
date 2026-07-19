import { ref, get, update, remove } from "firebase/database";
import { db } from '../firebase-config.js';
import { isAdmin } from './middleware/authGuard.js';

function userRef(uid) {
  return ref(db, `users/${uid}`);
}

export async function setUserRole(uid, newRole) {
  if (!isAdmin()) throw new Error('No permission to change roles');

  const validRoles = ['admin', 'journalist', 'user'];
  if (!validRoles.includes(newRole)) throw new Error('Invalid role');

  await update(userRef(uid), { role: newRole });
}

export async function deleteUser(uid) {
  if (!isAdmin()) throw new Error('No permission to delete users');

  await remove(ref(db, `users/${uid}`));

  const commentsSnap = await get(ref(db, 'comments'));
  if (commentsSnap.exists()) {
    const data = commentsSnap.val();
    const batch = {};
    for (const [id, comment] of Object.entries(data)) {
      if (comment.userUid === uid) {
        batch[`comments/${id}`] = null;
      }
    }
    if (Object.keys(batch).length) {
      await update(ref(db), batch);
    }
  }
}

export async function getAllUsers() {
  if (!isAdmin()) throw new Error('No permission');
  const { getAllUsers: fetchAll } = await import('./services/userService.js');
  return fetchAll();
}


