import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyC08R-B3u6ivxstiBPML1-RM3Xv1xlomgY",
  authDomain: "social-ecological-design-m.firebaseapp.com",
  databaseURL: "https://social-ecological-design-m-default-rtdb.firebaseio.com/",
  projectId: "social-ecological-design-m",
  storageBucket: "social-ecological-design-m.firebasestorage.app",
  messagingSenderId: "498405844705",
  appId: "1:498405844705:web:a395072f2833ea4c8cb9a0",
  measurementId: "G-PP6EP1DR4T"
};

const app     = initializeApp(firebaseConfig);
const auth    = getAuth(app);
const db      = getDatabase(app);

export { app, auth, db };
