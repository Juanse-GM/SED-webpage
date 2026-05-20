/**
 * firebase-config.js
 * ─────────────────────────────────────────────────────────────
 * Inicializa Firebase y exporta los servicios centrales.
 *
 * ⚠️  SETUP:
 *   1. Ve a https://console.firebase.google.com
 *   2. Crea un proyecto → Agrega una app web
 *   3. Copia tu firebaseConfig y pégalo abajo
 *   4. Activa Authentication → Email/Password
 *   5. Crea una base de datos Firestore en modo producción
 *   6. Copia las reglas de firestore.rules
 */

import { initializeApp }     from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth }           from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import { getFirestore }      from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
import { getStorage }        from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js';

// ── ⚙️  REEMPLAZA CON TU CONFIGURACIÓN DE FIREBASE ────────────
const firebaseConfig = {
  apiKey:            "YOUR_API_KEY",
  authDomain:        "YOUR_PROJECT.firebaseapp.com",
  projectId:         "YOUR_PROJECT_ID",
  storageBucket:     "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId:             "YOUR_APP_ID"
};
// ──────────────────────────────────────────────────────────────

const app     = initializeApp(firebaseConfig);
const auth    = getAuth(app);
const db      = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
