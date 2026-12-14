import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { app, isFirebaseConfigured } from '../config/firebase';

const auth = isFirebaseConfigured && app ? getAuth(app) : null;

const INTERNAL_DOMAIN = 'tostyarandas.local';
const LOCAL_SESSION_KEY = 'tostyarandas_local_admin_session';

/**
 * Transforma un nombre de usuario tradicional en el correo interno de Firebase Auth.
 * Ejemplo: "admin" -> "admin@tostyarandas.local"
 */
export function mapUsernameToInternalEmail(username) {
  const cleaned = String(username || '').trim().toLowerCase();
  if (!cleaned) return '';
  if (cleaned.includes('@')) return cleaned;
  return `${cleaned}@${INTERNAL_DOMAIN}`;
}

/**
 * Extrae el usuario legible desde el correo interno.
 */
export function getDisplayUsername(emailOrUser) {
  if (!emailOrUser) return 'admin';
  const str = String(emailOrUser);
  if (str.endsWith(`@${INTERNAL_DOMAIN}`)) {
    return str.replace(`@${INTERNAL_DOMAIN}`, '');
  }
  return str.split('@')[0] || str;
}

/**
 * Inicia sesión con Usuario y Contraseña tradicionales.
 * - Con Firebase configurado: usa signInWithEmailAndPassword(auth, mappedEmail, password).
 * - Sin Firebase (.env pendiente): activa modo demostración local para pruebas de UI.
 */
export async function loginAdmin(username, password) {
  const cleanUser = String(username || '').trim();
  const cleanPass = String(password || '');

  if (!cleanUser || !cleanPass) {
    throw new Error('Ingresa tu usuario y contraseña para continuar.');
  }

  const mappedEmail = mapUsernameToInternalEmail(cleanUser);

  if (isFirebaseConfigured && auth) {
    try {
      const credential = await signInWithEmailAndPassword(auth, mappedEmail, cleanPass);
      return {
        uid: credential.user.uid,
        username: getDisplayUsername(credential.user.email),
        email: credential.user.email,
        mode: 'firebase',
      };
    } catch (error) {
      const code = error?.code || '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found' ||
        code === 'auth/invalid-email'
      ) {
        throw new Error('Usuario o contraseña incorrectos. Verifica tus datos.');
      }
      if (code === 'auth/too-many-requests') {
        throw new Error('Demasiados intentos fallidos. Espera unos minutos e intenta de nuevo.');
      }
      throw new Error('No fue posible iniciar sesión. Verifica tu conexión o configuración de Firebase.');
    }
  }

  // Modo demostración local (solo cuando .env no tiene llaves de Firebase)
  if (cleanUser.toLowerCase() === 'admin' && cleanPass === 'tosty2026') {
    const localUser = {
      uid: 'local-demo-admin',
      username: 'admin',
      email: mappedEmail,
      mode: 'local-demo',
    };
    sessionStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(localUser));
    return localUser;
  }

  throw new Error('Credenciales de prueba inválidas. En modo local usa usuario "admin" y contraseña "tosty2026".');
}

export async function logoutAdmin() {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
  sessionStorage.removeItem(LOCAL_SESSION_KEY);
}

export function subscribeToAuth(callback) {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        callback({
          uid: firebaseUser.uid,
          username: getDisplayUsername(firebaseUser.email),
          email: firebaseUser.email,
          mode: 'firebase',
        });
      } else {
        callback(null);
      }
    });
  }

  // Modo demostración local
  try {
    const saved = sessionStorage.getItem(LOCAL_SESSION_KEY);
    callback(saved ? JSON.parse(saved) : null);
  } catch {
    callback(null);
  }
  return () => {};
}
