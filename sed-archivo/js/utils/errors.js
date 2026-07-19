const FIREBASE_ERROR_MAP = {
  // Authentication
  'auth/email-already-in-use':     'An account with this email already exists',
  'auth/invalid-email':            'Invalid email format',
  'auth/user-not-found':           'No account found with this email',
  'auth/wrong-password':           'Incorrect password',
  'auth/invalid-credential':       'Incorrect email or password',
  'auth/weak-password':            'Password is too weak',
  'auth/too-many-requests':        'Too many attempts. Try again later',
  'auth/network-request-failed':   'Network error. Check your connection',
  'auth/user-disabled':            'This account has been disabled',
  'auth/requires-recent-login':    'Please log out and log in again to continue',
  'auth/operation-not-allowed':    'This operation is not allowed',
  'auth/expired-action-code':      'The link has expired',
  'auth/invalid-action-code':      'Invalid link',
  'auth/unauthorized-continue-uri':'Unauthorized redirect',
  'auth/missing-android-pkg-name': 'Missing Android package name',
  'auth/missing-continue-uri':     'Missing continue URL',
  'auth/missing-ios-bundle-id':     'Missing iOS bundle ID',

  // Firestore
  'permission-denied':             'Access denied',
  'unavailable':                   'Service unavailable. Try again later',
  'not-found':                     'Resource not found',
  'already-exists':                'Resource already exists',
  'failed-precondition':           'Operation failed due to a precondition',
  'deadline-exceeded':             'Request timed out',
};

export class AuthError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
  }
}

export function toFriendlyError(error) {
  if (error instanceof AuthError) return error;

  const code = error?.code || error?.message || 'unknown';
  const message = FIREBASE_ERROR_MAP[code] || FIREBASE_ERROR_MAP[error?.message] || error?.message || 'An unexpected error occurred';
  return new AuthError(code, message);
}

export function assert(condition, message) {
  if (!condition) {
    throw new AuthError('validation', message);
  }
}
