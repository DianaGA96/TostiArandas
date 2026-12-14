import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  app,
  firebaseConfig,
  isFirebaseConfigured,
  isValidFirebaseValue,
} from '../config/firebase';

const storage =
  isFirebaseConfigured && app && isValidFirebaseValue(firebaseConfig.storageBucket)
    ? getStorage(app)
    : null;

const MAX_ORIGINAL_MB = 15;
const MAX_DIMENSION = 1000;
const MAX_INLINE_BYTES = 650_000;

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('El archivo seleccionado no es una imagen válida.'));
    img.src = src;
  });
}

/**
 * Redimensiona y comprime la imagen del producto en el navegador
 * para que cargue rápido en catálogo móvil y no exceda límites de almacenamiento.
 */
async function compressImage(file) {
  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  let { width, height } = img;
  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    const scale = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Fondo crema claro en caso de PNG con transparencia
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  let quality = 0.84;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);

  while (dataUrl.length > MAX_INLINE_BYTES && quality > 0.45) {
    quality -= 0.1;
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }

  const blob = await new Promise((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/jpeg', quality)
  );

  return { blob, dataUrl };
}

function sanitizeFileName(name) {
  return String(name || 'producto')
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 48);
}

/**
 * Sube una foto de producto seleccionada directamente por el administrador:
 * 1. Comprime/optimiza la imagen en el navegador.
 * 2. Si Firebase Storage está activo, la sube a `products/<timestamp>-<nombre>.jpg`.
 * 3. Si Storage no está habilitado (ej. plan Spark gratuito o modo local), guarda
 *    la imagen optimizada directamente para funcionar sin fricción.
 */
export async function uploadProductImage(file) {
  if (!file) {
    throw new Error('No se seleccionó ningún archivo.');
  }

  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Selecciona un archivo de imagen válido (JPG, PNG o WEBP).');
  }

  if (file.size > MAX_ORIGINAL_MB * 1024 * 1024) {
    throw new Error(`La imagen es demasiado grande. El máximo permitido es ${MAX_ORIGINAL_MB} MB.`);
  }

  const { blob, dataUrl } = await compressImage(file);

  if (isFirebaseConfigured && storage && blob) {
    try {
      const fileName = `${Date.now()}-${sanitizeFileName(file.name)}.jpg`;
      const storageRef = ref(storage, `products/${fileName}`);
      await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
      const downloadUrl = await getDownloadURL(storageRef);
      return { url: downloadUrl, storageMode: 'firebase-storage' };
    } catch (error) {
      console.warn(
        '[TostyArandas] Firebase Storage no disponible; usando imagen optimizada integrada:',
        error
      );
    }
  }

  return { url: dataUrl, storageMode: 'inline-optimized' };
}
