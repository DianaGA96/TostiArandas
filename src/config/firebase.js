import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
};

const PLACEHOLDER_MARKERS = ['tu_', 'tu-proyecto', 'your_', '000000000000'];

function isValidValue(val) {
  if (!val) return false;
  return !PLACEHOLDER_MARKERS.some((marker) => val.toLowerCase().includes(marker));
}

export const isFirebaseConfigured = Boolean(
  isValidValue(firebaseConfig.apiKey) &&
    isValidValue(firebaseConfig.authDomain) &&
    isValidValue(firebaseConfig.projectId) &&
    isValidValue(firebaseConfig.appId)
);

let app = null;
let auth = null;
let db = null;
let storage = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    if (isValidValue(firebaseConfig.storageBucket)) {
      storage = getStorage(app);
    }
  } catch (error) {
    console.warn('[TostyArandas] Error al inicializar Firebase, usando modo local:', error);
  }
}

export { app, auth, db, storage, firebaseConfig };
