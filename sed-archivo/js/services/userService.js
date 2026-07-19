import {
  ref,
  set,
  get,
  update,
} from "firebase/database";

import { db } from '../../firebase-config.js';
import { assert } from '../utils/errors.js';
import { validateUsername, sanitizeString } from '../utils/validators.js';

const USERS_PATH = 'users';

function userRef(uid) {
  return ref(db, `${USERS_PATH}/${uid}`);
}

function usersRef() {
  return ref(db, USERS_PATH);
}

function now() {
  return { '.sv': 'timestamp' };
}

export async function createUserProfile(uid, { email, name, username, photoURL = null }) {
  assert(uid, 'UID is required');

  const profile = {
    uid,
    email: sanitizeString(email),
    name: sanitizeString(name),
    username: sanitizeString(username || name),
    photoURL,
    role: 'user',
    verified: false,
    createdAt: now(),
    updatedAt: now(),
    lastLogin: now(),
  };

  await set(userRef(uid), profile);
  return profile;
}

export async function getUserProfile(uid) {
  if (!uid) return null;
  const snap = await get(userRef(uid));
  if (!snap.exists()) return null;
  return { id: uid, ...snap.val() };
}

export async function updateLastLogin(uid) {
  if (!uid) return;
  await update(userRef(uid), { lastLogin: now() });
}

export async function getAllUsers() {
  const snap = await get(usersRef());
  if (!snap.exists()) return [];
  const data = snap.val();
  return Object.keys(data).map(key => ({ id: key, ...data[key] }));
}


