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
import { COMPILED_MUNICIPALITIES } from '../data/compiledStatesMap';

const STORAGE_KEYS = {
  products: 'tostyarandas_local_products_v1',
  productsSeedSignature: 'tostyarandas_local_products_seed_sig_v1',
  venues: 'tostyarandas_local_venues_v1',
  routes: 'tostyarandas_local_routes_v2',
  coverage: 'tostyarandas_local_coverage_v1',
  settings: 'tostyarandas_local_settings_v1',
};

const CURRENT_PRODUCTS_SEED_SIG = JSON.stringify(
  MOCK_PRODUCTS.map((p) => [p.id, p.name, p.category, p.weight, p.price, p.wholesalePrice, p.imageUrl])
);

function readLocalProducts() {
  try {
    const savedSig = localStorage.getItem(STORAGE_KEYS.productsSeedSignature);
    if (savedSig !== CURRENT_PRODUCTS_SEED_SIG) {
      localStorage.removeItem(STORAGE_KEYS.products);
      localStorage.setItem(STORAGE_KEYS.productsSeedSignature, CURRENT_PRODUCTS_SEED_SIG);
      return MOCK_PRODUCTS;
    }
  } catch {
    return MOCK_PRODUCTS;
  }
  return readLocal(STORAGE_KEYS.products, MOCK_PRODUCTS);
}

function writeLocalProducts(data) {
  try {
    localStorage.setItem(STORAGE_KEYS.productsSeedSignature, CURRENT_PRODUCTS_SEED_SIG);
  } catch {
    // ignore storage quota errors
  }
  writeLocal(STORAGE_KEYS.products, data);
}

export function buildDefaultCoverageMap() {
  return COMPILED_MUNICIPALITIES.map((m) => ({
    id: m.id,
    stateId: m.stateId,
    stateName: m.stateName,
    name: m.name,
    isHub: Boolean(m.isHub),
    covered: true,
    localities: [...(m.localities || [])],
    notes: m.defaultNotes || '',
  }));
}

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
  return readLocalProducts();
}

export async function getAdminProducts() {
  if (isFirebaseConfigured && db) {
    const snap = await getDocs(collection(db, 'products'));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return readLocalProducts();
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

  const current = readLocalProducts();
  if (existingId) {
    const updated = current.map((item) =>
      item.id === existingId ? { ...item, ...payload } : item
    );
    writeLocalProducts(updated);
    return { id: existingId, ...payload };
  }
  const newItem = { id: generateLocalId('prod'), ...payload };
  writeLocalProducts([newItem, ...current]);
  return newItem;
}

export async function deleteProduct(productId) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'products', productId));
    return;
  }
  const current = readLocalProducts();
  writeLocalProducts(current.filter((item) => item.id !== productId));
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

  const current = readLocalProducts();
  const existingNames = new Set(
    current.map((item) => String(item.name || '').trim().toLowerCase())
  );
  const toAdd = MOCK_PRODUCTS.filter(
    (item) => !existingNames.has(item.name.trim().toLowerCase())
  );
  const merged = [...current, ...toAdd];
  writeLocalProducts(merged);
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
  const normalizedLocalities = Array.isArray(route.localities)
    ? route.localities.map((s) => String(s).trim()).filter(Boolean)
    : typeof route.localities === 'string'
      ? route.localities
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const payload = {
    state: String(route.state || 'Jalisco').trim(),
    zone: String(route.zone || '').trim(),
    localities: normalizedLocalities,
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

// =============================================================================
// COBERTURA 3 ESTADOS (JALISCO, GUANAJUATO Y MICHOACÁN) — Colección `coverage`
// =============================================================================
function mergeWithCompiledDefaults(overridesById) {
  return buildDefaultCoverageMap().map((base) => {
    const override = overridesById.get(base.id);
    if (!override) return base;
    return {
      ...base,
      covered: override.covered !== undefined ? Boolean(override.covered) : base.covered,
      notes: override.notes !== undefined ? String(override.notes) : base.notes,
      localities: Array.isArray(override.localities) ? override.localities : base.localities,
    };
  });
}

export async function getCoverageMunicipalities() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'coverage'));
      const overrides = new Map();
      snap.docs.forEach((d) => overrides.set(d.id, d.data()));
      return mergeWithCompiledDefaults(overrides);
    } catch (error) {
      console.warn('[TostyArandas] Error leyendo coverage de Firestore, usando respaldo:', error);
      return buildDefaultCoverageMap();
    }
  }

  const localSaved = readLocal(STORAGE_KEYS.coverage, null);
  if (!Array.isArray(localSaved)) return buildDefaultCoverageMap();
  const overrides = new Map(localSaved.map((item) => [item.id, item]));
  return mergeWithCompiledDefaults(overrides);
}

export async function saveCoverageMunicipality(municipalityId, updates) {
  const defaults = buildDefaultCoverageMap().find((m) => m.id === municipalityId);
  if (!defaults) {
    throw new Error('Municipio no encontrado.');
  }

  const normalizedLocalities = Array.isArray(updates.localities)
    ? updates.localities.map((s) => String(s).trim()).filter(Boolean)
    : typeof updates.localities === 'string'
      ? updates.localities
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : defaults.localities;

  const payload = {
    id: municipalityId,
    stateId: defaults.stateId,
    stateName: defaults.stateName,
    name: defaults.name,
    isHub: defaults.isHub,
    covered: updates.covered !== undefined ? Boolean(updates.covered) : defaults.covered,
    notes: updates.notes !== undefined ? String(updates.notes).trim() : defaults.notes,
    localities: normalizedLocalities,
  };

  if (isFirebaseConfigured && db) {
    await setDoc(
      doc(db, 'coverage', municipalityId),
      { ...payload, updatedAt: serverTimestamp() },
      { merge: true }
    );
    return payload;
  }

  const current = await getCoverageMunicipalities();
  const next = current.map((item) => (item.id === municipalityId ? { ...item, ...payload } : item));
  writeLocal(STORAGE_KEYS.coverage, next);
  return payload;
}

export async function seedCoverageCollection() {
  const defaults = buildDefaultCoverageMap();
  if (isFirebaseConfigured && db) {
    for (const item of defaults) {
      await setDoc(
        doc(db, 'coverage', item.id),
        { ...item, updatedAt: serverTimestamp() },
        { merge: true }
      );
    }
    return defaults.length;
  }
  writeLocal(STORAGE_KEYS.coverage, defaults);
  return defaults.length;
}
