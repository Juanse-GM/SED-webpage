import { ref, get, push, update, remove, onValue, query, orderByChild, equalTo } from "firebase/database";
import { db } from '../firebase-config.js';
import { getCurrentProfile } from './middleware/authGuard.js';

let _currentUnsub = null;

export function watchComments(articleId, callback) {
  if (_currentUnsub) { _currentUnsub(); _currentUnsub = null; }
  const q = query(ref(db, 'comments'), orderByChild('articleId'), equalTo(articleId));
  const unsub = onValue(q, (snap) => {
    const list = [];
    snap.forEach(child => {
      list.push({ id: child.key, ...child.val() });
    });
    list.sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
    callback(list);
  });
  _currentUnsub = unsub;
  return unsub;
}

export function unwatchComments() {
  if (_currentUnsub) { _currentUnsub(); _currentUnsub = null; }
}

export async function addComment(articleId, content) {
  const me = getCurrentProfile();
  if (!me) throw new Error('You must log in to comment');
  const trimmed = content?.trim();
  if (!trimmed) throw new Error('Comment cannot be empty');

  await push(ref(db, 'comments'), {
    articleId,
    userUid:   me.uid,
    userName:  me.name,
    content:   trimmed,
    createdAt: new Date().toISOString(),
  });
}

export async function editComment(commentId, newContent) {
  const me = getCurrentProfile();
  if (!me) throw new Error('You must log in to comment');
  const trimmed = newContent?.trim();
  if (!trimmed) throw new Error('Comment cannot be empty');

  await update(ref(db, `comments/${commentId}`), {
    content:   trimmed,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteComment(commentId) {
  await remove(ref(db, `comments/${commentId}`));
}

export async function getComments(articleId) {
  const snap = await get(ref(db, 'comments'));
  if (!snap.exists()) return [];
  const data = snap.val();
  return Object.entries(data)
    .filter(([, c]) => c.articleId === articleId)
    .map(([id, c]) => ({ id, ...c }))
    .sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
}
