import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import {
  MOCK_PRODUCTS,
  MOCK_VENUES,
  MOCK_ROUTES,
  DEFAULT_SETTINGS,
} from '../data/mockSeedData';

const STORAGE_KEYS = {
  products: 'tostyarandas_local_products_v1',
  venues: 'tostyarandas_local_venues_v1',
  routes: 'tostyarandas_local_routes_v1',
  settings: 'tostyarandas_local_settings_v1',
};

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn('[TostyArandas] No se pudo guardar en localStorage:', err);
  }
}

function generateLocalId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// =============================================================================
// PRODUCTOS
// =============================================================================
export async function getProducts() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'products'));
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return items.length > 0 ? items : MOCK_PRODUCTS;
    } catch (error) {
      console.warn('[TostyArandas] Error leyendo products de Firestore, usando respaldo:', error);
      return MOCK_PRODUCTS;
    }
  }
  return readLocal(STORAGE_KEYS.products, MOCK_PRODUCTS);
}

export async function getAdminProducts() {
  if (isFirebaseConfigured && db) {
    const snap = await getDocs(collection(db, 'products'));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return readLocal(STORAGE_KEYS.products, MOCK_PRODUCTS);
}

export async function saveProduct(product, existingId = null) {
  const payload = {
    name: String(product.name || '').trim(),
    category: product.category || 'Frituras Clásicas',
    weight: String(product.weight || '').trim(),
    description: String(product.description || '').trim(),
    price: Number(product.price) || 0,
    wholesalePrice: Number(product.wholesalePrice) || 0,
    showPrice: Boolean(product.showPrice),
    featured: Boolean(product.featured),
    tag: String(product.tag || '').trim(),
    imageUrl: String(product.imageUrl || '').trim() || '/images/papas-clasicas.jpg',
  };

  if (isFirebaseConfigured && db) {
    if (existingId) {
      const ref = doc(db, 'products', existingId);
      await updateDoc(ref, { ...payload, updatedAt: serverTimestamp() });
      return { id: existingId, ...payload };
    }
    const created = await addDoc(collection(db, 'products'), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: created.id, ...payload };
  }

  const current = readLocal(STORAGE_KEYS.products, MOCK_PRODUCTS);
  if (existingId) {
    const updated = current.map((item) =>
      item.id === existingId ? { ...item, ...payload } : item
    );
    writeLocal(STORAGE_KEYS.products, updated);
    return { id: existingId, ...payload };
  }
  const newItem = { id: generateLocalId('prod'), ...payload };
  writeLocal(STORAGE_KEYS.products, [newItem, ...current]);
  return newItem;
}

export async function deleteProduct(productId) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'products', productId));
    return;
  }
  const current = readLocal(STORAGE_KEYS.products, MOCK_PRODUCTS);
  writeLocal(
    STORAGE_KEYS.products,
    current.filter((item) => item.id !== productId)
  );
}

/**
 * Utilidad de un clic en /admin: "Cargar Productos de Prueba"
 * Carga los productos semilla de TostyArandas evitando duplicados por nombre.
 */
export async function seedSampleProducts() {
  if (isFirebaseConfigured && db) {
    const existingSnap = await getDocs(collection(db, 'products'));
    const existingNames = new Set(
      existingSnap.docs.map((d) => String(d.data()?.name || '').trim().toLowerCase())
    );

    let inserted = 0;
    for (const item of MOCK_PRODUCTS) {
      const normalized = item.name.trim().toLowerCase();
      if (!existingNames.has(normalized)) {
        const { id: _ignore, ...data } = item;
        await addDoc(collection(db, 'products'), {
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        inserted += 1;
      }
    }
    return inserted;
  }

  const current = readLocal(STORAGE_KEYS.products, []);
  const existingNames = new Set(
    current.map((item) => String(item.name || '').trim().toLowerCase())
  );
  const toAdd = MOCK_PRODUCTS.filter(
    (item) => !existingNames.has(item.name.trim().toLowerCase())
  );
  const merged = [...current, ...toAdd];
  writeLocal(STORAGE_KEYS.products, merged);
  return toAdd.length;
}

// =============================================================================
// SALONES DE EVENTOS (VENUES)
// =============================================================================
export async function getVenues() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'venues'));
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return items.length > 0 ? items : MOCK_VENUES;
    } catch {
      return MOCK_VENUES;
    }
  }
  return readLocal(STORAGE_KEYS.venues, MOCK_VENUES);
}

export async function getAdminVenues() {
  if (isFirebaseConfigured && db) {
    const snap = await getDocs(collection(db, 'venues'));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return readLocal(STORAGE_KEYS.venues, MOCK_VENUES);
}

export async function saveVenue(venue, existingId = null) {
  const payload = {
    name: String(venue.name || '').trim(),
    municipality: String(venue.municipality || '').trim(),
    capacity: String(venue.capacity || '').trim(),
    eventTypes: String(venue.eventTypes || '').trim(),
    highlight: String(venue.highlight || '').trim(),
  };

  if (isFirebaseConfigured && db) {
    if (existingId) {
      await updateDoc(doc(db, 'venues', existingId), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      return { id: existingId, ...payload };
    }
    const created = await addDoc(collection(db, 'venues'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id: created.id, ...payload };
  }

  const current = readLocal(STORAGE_KEYS.venues, MOCK_VENUES);
  if (existingId) {
    const updated = current.map((v) => (v.id === existingId ? { ...v, ...payload } : v));
    writeLocal(STORAGE_KEYS.venues, updated);
    return { id: existingId, ...payload };
  }
  const newItem = { id: generateLocalId('venue'), ...payload };
  writeLocal(STORAGE_KEYS.venues, [newItem, ...current]);
  return newItem;
}

export async function deleteVenue(venueId) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'venues', venueId));
    return;
  }
  const current = readLocal(STORAGE_KEYS.venues, MOCK_VENUES);
  writeLocal(
    STORAGE_KEYS.venues,
    current.filter((v) => v.id !== venueId)
  );
}

// =============================================================================
// RUTAS Y COBERTURA (ROUTES)
// =============================================================================
export async function getRoutes() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'routes'));
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return items.length > 0 ? items : MOCK_ROUTES;
    } catch {
      return MOCK_ROUTES;
    }
  }
  return readLocal(STORAGE_KEYS.routes, MOCK_ROUTES);
}

export async function getAdminRoutes() {
  if (isFirebaseConfigured && db) {
    const snap = await getDocs(collection(db, 'routes'));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return readLocal(STORAGE_KEYS.routes, MOCK_ROUTES);
}

export async function saveRoute(route, existingId = null) {
  const payload = {
    zone: String(route.zone || '').trim(),
    municipality: String(route.municipality || '').trim(),
    days: String(route.days || '').trim(),
    schedule: String(route.schedule || '').trim(),
    notes: String(route.notes || '').trim(),
    status: String(route.status || 'Ruta Activa').trim(),
  };

  if (isFirebaseConfigured && db) {
    if (existingId) {
      await updateDoc(doc(db, 'routes', existingId), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      return { id: existingId, ...payload };
    }
    const created = await addDoc(collection(db, 'routes'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id: created.id, ...payload };
  }

  const current = readLocal(STORAGE_KEYS.routes, MOCK_ROUTES);
  if (existingId) {
    const updated = current.map((r) => (r.id === existingId ? { ...r, ...payload } : r));
    writeLocal(STORAGE_KEYS.routes, updated);
    return { id: existingId, ...payload };
  }
  const newItem = { id: generateLocalId('route'), ...payload };
  writeLocal(STORAGE_KEYS.routes, [newItem, ...current]);
  return newItem;
}

export async function deleteRoute(routeId) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'routes', routeId));
    return;
  }
  const current = readLocal(STORAGE_KEYS.routes, MOCK_ROUTES);
  writeLocal(
    STORAGE_KEYS.routes,
    current.filter((r) => r.id !== routeId)
  );
}

// =============================================================================
// CONFIGURACIÓN GENERAL (SETTINGS)
// =============================================================================
export async function getSettings() {
  if (isFirebaseConfigured && db) {
    try {
      const ref = doc(db, 'settings', 'general');
      const snap = await getDoc(ref);
      if (snap.exists()) {
        return { ...DEFAULT_SETTINGS, ...snap.data() };
      }
      return DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }
  return { ...DEFAULT_SETTINGS, ...readLocal(STORAGE_KEYS.settings, DEFAULT_SETTINGS) };
}

export async function saveSettings(newSettings) {
  const digits = String(newSettings.phoneDisplay || DEFAULT_SETTINGS.phoneDisplay).replace(/\D/g, '');
  const normalizedPhone = digits.startsWith('52') ? digits : `52${digits || '3481046705'}`;

  const payload = {
    ...DEFAULT_SETTINGS,
    ...newSettings,
    phoneRaw: normalizedPhone,
    whatsappNumber: normalizedPhone,
  };

  if (isFirebaseConfigured && db) {
    await setDoc(
      doc(db, 'settings', 'general'),
      { ...payload, updatedAt: serverTimestamp() },
      { merge: true }
    );
    return payload;
  }

  writeLocal(STORAGE_KEYS.settings, payload);
  return payload;
}

/**
 * Carga inicial opcional de salones y rutas de ejemplo en Firestore desde /admin
 */
export async function seedVenuesAndRoutes() {
  if (isFirebaseConfigured && db) {
    const venuesSnap = await getDocs(collection(db, 'venues'));
    if (venuesSnap.empty) {
      for (const v of MOCK_VENUES) {
        const { id: _ignore, ...data } = v;
        await addDoc(collection(db, 'venues'), { ...data, createdAt: serverTimestamp() });
      }
    }
    const routesSnap = await getDocs(collection(db, 'routes'));
    if (routesSnap.empty) {
      for (const r of MOCK_ROUTES) {
        const { id: _ignore, ...data } = r;
        await addDoc(collection(db, 'routes'), { ...data, createdAt: serverTimestamp() });
      }
    }
    return true;
  }
  writeLocal(STORAGE_KEYS.venues, MOCK_VENUES);
  writeLocal(STORAGE_KEYS.routes, MOCK_ROUTES);
  return true;
}
