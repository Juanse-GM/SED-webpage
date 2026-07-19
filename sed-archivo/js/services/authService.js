import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  onAuthStateChanged,
} from "firebase/auth";

import { auth } from '../../firebase-config.js';
import { toFriendlyError, assert } from '../utils/errors.js';
import { validateEmail, validatePassword, validateUsername } from '../utils/validators.js';
import { createUserProfile, updateLastLogin } from './userService.js';

let _authInitialized = false;
let _listeners = [];

function buildProfile(firebaseUser, rtdbData = null) {
  if (!firebaseUser) return null;
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    emailVerified: firebaseUser.emailVerified,
    name: rtdbData?.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
    role: rtdbData?.role || 'user',
    photoURL: rtdbData?.photoURL || firebaseUser.photoURL || null,
    createdAt: rtdbData?.createdAt || null,
    lastLogin: rtdbData?.lastLogin || null,
    username: rtdbData?.username || null,
  };
}

function notify(profile) {
  _listeners.forEach(fn => fn(profile));
}

export function onAuthChange(fn) {
  _listeners.push(fn);
  if (!_authInitialized) {
    _authInitialized = true;
    onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const { getUserProfile } = await import('./userService.js');
          const rtdbData = await getUserProfile(firebaseUser.uid);
          console.log('[onAuthChange] rtdbData:', rtdbData);
          notify(buildProfile(firebaseUser, rtdbData));
        } catch (err) {
          console.warn('[onAuthChange] Failed to fetch RTDB profile:', err);
          notify(buildProfile(firebaseUser));
        }
      } else {
        notify(null);
      }
    });
  }
  return () => { _listeners = _listeners.filter(f => f !== fn); };
}

export async function registerWithEmail(email, password, username) {
  const emailResult = validateEmail(email);
  assert(emailResult.valid, emailResult.error);

  const passResult = validatePassword(password);
  assert(passResult.valid, passResult.error);

  const nameResult = validateUsername(username);
  assert(nameResult.valid, nameResult.error);

  const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const firebaseUser = userCredential.user;

  await Promise.all([
    createUserProfile(firebaseUser.uid, {
      email: firebaseUser.email,
      name: username.trim(),
      username: username.trim(),
    }),
    sendEmailVerification(firebaseUser),
  ]);

  return buildProfile(firebaseUser, { name: username.trim(), role: 'user' });
}

export async function loginWithEmail(email, password) {
  const emailResult = validateEmail(email);
  assert(emailResult.valid, emailResult.error);

  assert(password && password.length > 0, 'Password is required');

  const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const firebaseUser = userCredential.user;

  await updateLastLogin(firebaseUser.uid);

  try {
    const { getUserProfile } = await import('./userService.js');
    const rtdbData = await getUserProfile(firebaseUser.uid);
    console.log('[loginWithEmail] rtdbData:', rtdbData);
    return buildProfile(firebaseUser, rtdbData);
  } catch (err) {
    console.warn('[loginWithEmail] Failed to fetch RTDB profile:', err);
    return buildProfile(firebaseUser);
  }
}

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  const userCredential = await signInWithPopup(auth, provider);
  const firebaseUser = userCredential.user;

  const { getUserProfile } = await import('./userService.js');
  let rtdbData = await getUserProfile(firebaseUser.uid);

  if (!rtdbData) {
    await createUserProfile(firebaseUser.uid, {
      email: firebaseUser.email,
      name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
    });
  }

  await updateLastLogin(firebaseUser.uid);
  rtdbData = await getUserProfile(firebaseUser.uid);
  return buildProfile(firebaseUser, rtdbData);
}

export async function logout() {
  await signOut(auth);
}

export async function sendPasswordReset(email) {
  const emailResult = validateEmail(email);
  assert(emailResult.valid, emailResult.error);
  await sendPasswordResetEmail(auth, email.trim());
}

export async function sendVerificationEmail() {
  const user = auth.currentUser;
  assert(user, 'No user is currently logged in');
  await sendEmailVerification(user);
}

export function getCurrentFirebaseUser() {
  return auth.currentUser;
}
