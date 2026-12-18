import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Lock,
  LogOut,
  ArrowLeft,
  Package,
  Building2,
  MapPin,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Database,
  Save,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  Upload,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { isFirebaseConfigured } from '../config/firebase';
import { loginAdmin, logoutAdmin, subscribeToAuth } from '../services/authService';
import { uploadProductImage } from '../services/storageService';
import {
  getAdminProducts,
  saveProduct,
  deleteProduct,
  seedSampleProducts,
  getAdminVenues,
  saveVenue,
  deleteVenue,
  getAdminRoutes,
  saveRoute,
  deleteRoute,
  getSettings,
  saveSettings,
  seedVenuesAndRoutes,
  getCoverageMunicipalities,
  saveCoverageMunicipality,
  seedCoverageCollection,
} from '../services/firestoreService';
import { ADMIN_CATEGORIES, DEFAULT_SETTINGS } from '../data/mockSeedData';

const EMPTY_PRODUCT = {
  name: '',
  category: 'Frituras Clásicas',
  weight: '',
  description: '',
  price: '',
  wholesalePrice: '',
  showPrice: true,
  tag: '',
  imageUrl: '',
};

const EMPTY_VENUE = {
  name: '',
  municipality: 'Arandas, Jal.',
  capacity: '',
  eventTypes: '',
  highlight: '',
};

const EMPTY_ROUTE = {
  state: 'Jalisco',
  zone: '',
  localities: '',
};

export default function AdminPage({ onNavigateHome }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  // Login tradicional: SOLO Usuario y Contraseña
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Navegación del panel
  const [activeTab, setActiveTab] = useState('productos');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Datos CRUD
  const [products, setProducts] = useState([]);
  const [venues, setVenues] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [coverageList, setCoverageList] = useState([]);
  const [coverageStateFilter, setCoverageStateFilter] = useState('todos');
  const [editingCoverageId, setEditingCoverageId] = useState(null);
  const [coverageDraft, setCoverageDraft] = useState({ notes: '', localitiesText: '' });
  const [settingsForm, setSettingsForm] = useState(DEFAULT_SETTINGS);

  // Formularios
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [editingProductId, setEditingProductId] = useState(null);

  const [venueForm, setVenueForm] = useState(EMPTY_VENUE);
  const [editingVenueId, setEditingVenueId] = useState(null);

  const [routeForm, setRouteForm] = useState(EMPTY_ROUTE);
  const [editingRouteId, setEditingRouteId] = useState(null);

  const [busyAction, setBusyAction] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageFileSelected = async (file) => {
    if (!file) return;
    setUploadingImage(true);
    try {
      const { url, storageMode } = await uploadProductImage(file);
      setProductForm((prev) => ({ ...prev, imageUrl: url }));
      showToast(
        'success',
        storageMode === 'firebase-storage'
          ? 'Foto subida correctamente a Firebase Storage.'
          : 'Foto optimizada y lista para guardarse con el producto.'
      );
    } catch (err) {
      showToast('error', err.message || 'No se pudo cargar la imagen.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  useEffect(() => {
    const unsub = subscribeToAuth((currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const showToast = (type, text) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((curr) => (curr.text === text ? { type: '', text: '' } : curr));
    }, 4500);
  };

  const loadAllAdminData = useCallback(async () => {
    try {
      const [prods, vens, rts, covs, sets] = await Promise.all([
        getAdminProducts(),
        getAdminVenues(),
        getAdminRoutes(),
        getCoverageMunicipalities(),
        getSettings(),
      ]);
      setProducts(prods);
      setVenues(vens);
      setRoutes(rts);
      setCoverageList(covs);
      setSettingsForm(sets);
    } catch (err) {
      showToast('error', `Error al cargar datos: ${err.message}`);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadAllAdminData();
    }
  }, [user, loadAllAdminData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const loggedUser = await loginAdmin(username, password);
      setUser(loggedUser);
      setUsername('');
      setPassword('');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setUser(null);
  };

  // ---------------- CRUD PRODUCTOS ----------------
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      await saveProduct(productForm, editingProductId);
      setProductForm(EMPTY_PRODUCT);
      setEditingProductId(null);
      await loadAllAdminData();
      showToast(
        'success',
        editingProductId ? 'Producto actualizado correctamente.' : 'Producto agregado al catálogo.'
      );
    } catch (err) {
      showToast('error', `No se pudo guardar el producto: ${err.message}`);
    } finally {
      setBusyAction(false);
    }
  };

  const handleSeedProducts = async () => {
    setBusyAction(true);
    try {
      const count = await seedSampleProducts();
      await loadAllAdminData();
      showToast(
        'success',
        count > 0
          ? `Se cargaron ${count} productos de prueba de TostyArandas.`
          : 'Todos los productos de prueba ya estaban cargados en el catálogo.'
      );
    } catch (err) {
      showToast('error', `Error al cargar productos de prueba: ${err.message}`);
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`¿Eliminar "${name}" del catálogo?`)) return;
    setBusyAction(true);
    try {
      await deleteProduct(id);
      await loadAllAdminData();
      showToast('success', 'Producto eliminado.');
    } catch (err) {
      showToast('error', `Error al eliminar: ${err.message}`);
    } finally {
      setBusyAction(false);
    }
  };

  const handleToggleProductPrice = async (item) => {
    try {
      await saveProduct({ ...item, showPrice: !item.showPrice }, item.id);
      await loadAllAdminData();
    } catch (err) {
      showToast('error', `No se pudo actualizar visibilidad de precio: ${err.message}`);
    }
  };

  // ---------------- CRUD SALONES ----------------
  const handleVenueSubmit = async (e) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      await saveVenue(venueForm, editingVenueId);
      setVenueForm(EMPTY_VENUE);
      setEditingVenueId(null);
      await loadAllAdminData();
      showToast(
        'success',
        editingVenueId ? 'Salón actualizado correctamente.' : 'Salón de eventos registrado.'
      );
    } catch (err) {
      showToast('error', `No se pudo guardar el salón: ${err.message}`);
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeleteVenue = async (id, name) => {
    if (!window.confirm(`¿Eliminar el salón "${name}"?`)) return;
    setBusyAction(true);
    try {
      await deleteVenue(id);
      await loadAllAdminData();
      showToast('success', 'Salón eliminado.');
    } catch (err) {
      showToast('error', `Error al eliminar salón: ${err.message}`);
    } finally {
      setBusyAction(false);
    }
  };

  // ---------------- CRUD RUTAS ----------------
  const handleRouteSubmit = async (e) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      await saveRoute(routeForm, editingRouteId);
      setRouteForm(EMPTY_ROUTE);
      setEditingRouteId(null);
      await loadAllAdminData();
      showToast(
        'success',
        editingRouteId ? 'Ruta actualizada correctamente.' : 'Nueva ruta agregada.'
      );
    } catch (err) {
      showToast('error', `No se pudo guardar la ruta: ${err.message}`);
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeleteRoute = async (id, zone) => {
    if (!window.confirm(`¿Eliminar la ruta "${zone}"?`)) return;
    setBusyAction(true);
    try {
      await deleteRoute(id);
      await loadAllAdminData();
      showToast('success', 'Ruta eliminada.');
    } catch (err) {
      showToast('error', `Error al eliminar ruta: ${err.message}`);
    } finally {
      setBusyAction(false);
    }
  };

  // ---------------- CONFIGURACIÓN GENERAL ----------------
  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      const saved = await saveSettings(settingsForm);
      setSettingsForm(saved);
      showToast('success', 'Configuración general guardada correctamente.');
    } catch (err) {
      showToast('error', `Error al guardar configuración: ${err.message}`);
    } finally {
      setBusyAction(false);
    }
  };

  const handleSeedVenuesRoutes = async () => {
    setBusyAction(true);
    try {
      await seedVenuesAndRoutes();
      await loadAllAdminData();
      showToast('success', 'Salones y rutas de ejemplo cargados.');
    } catch (err) {
      showToast('error', `Error al cargar datos de ejemplo: ${err.message}`);
    } finally {
      setBusyAction(false);
    }
  };

  // ---------------- COBERTURA 3 ESTADOS (MAPA 2.5D) ----------------
  const handleToggleCoverage = async (item) => {
    try {
      await saveCoverageMunicipality(item.id, {
        covered: !item.covered,
        notes: item.notes,
        localities: item.localities,
      });
      await loadAllAdminData();
      showToast(
        'success',
        `${item.name} ahora está ${!item.covered ? 'activo' : 'pausado'} en el mapa 2.5D.`
      );
    } catch (err) {
      showToast('error', `Error al actualizar municipio: ${err.message}`);
    }
  };

  const handleSaveCoverageNotes = async (item) => {
    setBusyAction(true);
    try {
      await saveCoverageMunicipality(item.id, {
        covered: item.covered,
        notes: coverageDraft.notes,
        localities: coverageDraft.localitiesText,
      });
      setEditingCoverageId(null);
      await loadAllAdminData();
      showToast('success', `Notas y localidades de ${item.name} actualizadas.`);
    } catch (err) {
      showToast('error', `Error al guardar notas: ${err.message}`);
    } finally {
      setBusyAction(false);
    }
  };

  const handleSeedCoverage = async () => {
    setBusyAction(true);
    try {
      const total = await seedCoverageCollection();
      await loadAllAdminData();
      showToast('success', `Se sincronizaron ${total} municipios de Jalisco, Guanajuato y Michoacán.`);
    } catch (err) {
      showToast('error', `Error al restaurar cobertura: ${err.message}`);
    } finally {
      setBusyAction(false);
    }
  };

  if (!authReady) {
    return (
      <div className="admin-login-page">
        <div className="branded-loader">
          <img
            src="/images/logo-variants/mascot-outline-orange.png"
            alt="TostyArandas"
            width="84"
            height="71"
          />
          <p>Cargando panel de administración...</p>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // PANTALLA DE INICIO DE SESIÓN (SOLO USUARIO Y CONTRASEÑA TRADICIONAL)
  // ===========================================================================
  if (!user) {
    return (
      <div className="admin-login-page">
        <div className="admin-login-card">
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div
              className="brand-mark brand-mark-mascot"
              style={{ margin: '0 auto 0.85rem', width: '74px', height: '74px' }}
            >
              <img
                src="/images/logo-variants/mascot-nav.png"
                alt="TostyArandas"
                width="68"
                height="58"
              />
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.6rem',
                margin: '0 0 0.25rem',
              }}
            >
              Panel TostyArandas
            </h1>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
              Acceso exclusivo para administración del catálogo y eventos
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div className="admin-dev-notice">
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Modo demostración local activo:</strong> aún no se detectan credenciales de
                Firebase en <code>.env</code>. Puedes probar el panel con usuario{' '}
                <strong>admin</strong> y contraseña <strong>tosty2026</strong>.
              </div>
            </div>
          )}

          {loginError && <div className="alert-banner alert-error">{loginError}</div>}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-field">
              <label htmlFor="admin-username">Usuario</label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                className="form-input"
                placeholder="Ingresa tu usuario"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="admin-password">Contraseña</label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                className="form-input"
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loggingIn}
              style={{ marginTop: '0.35rem' }}
            >
              <Lock size={17} />
              <span>{loggingIn ? 'Verificando acceso...' : 'Iniciar Sesión'}</span>
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
            <button
              type="button"
              onClick={onNavigateHome}
              style={{
                border: 'none',
                background: 'none',
                color: 'var(--color-text-muted)',
                fontWeight: 700,
                fontSize: '0.86rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <ArrowLeft size={15} />
              <span>Volver al catálogo público</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // DASHBOARD PROTEGIDO DE ADMINISTRACIÓN
  // ===========================================================================
  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="container admin-topbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <span className="brand-name" style={{ color: '#fff', fontFamily: 'var(--font-display)' }}>
              Tosty<span style={{ color: 'var(--color-primary-yellow)' }}>Arandas</span>
            </span>
            <span
              style={{
                fontSize: '0.76rem',
                fontWeight: 800,
                background: 'rgba(255, 199, 0, 0.18)',
                color: 'var(--color-primary-yellow)',
                padding: '0.25rem 0.65rem',
                borderRadius: '99px',
              }}
            >
              Admin · {user.username}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button type="button" className="btn btn-call btn-sm" onClick={onNavigateHome}>
              <ArrowLeft size={15} />
              <span>Ver Sitio Público</span>
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleLogout}>
              <LogOut size={15} />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingBottom: '3.5rem' }}>
        {!isFirebaseConfigured && (
          <div className="admin-dev-notice" style={{ marginTop: '1.25rem' }}>
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Modo respaldo local (sin llaves Firebase en .env):</strong> tus cambios se
              guardan localmente en este navegador para pruebas de diseño. Cuando configures{' '}
              <code>.env</code> con tu proyecto de Firebase, todos los cambios se sincronizarán en
              Cloud Firestore.
            </div>
          </div>
        )}

        {feedback.text && (
          <div
            className={`alert-banner ${
              feedback.type === 'error' ? 'alert-error' : 'alert-success'
            }`}
            style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <CheckCircle2 size={17} />
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="admin-tabs">
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'productos' ? 'active' : ''}`}
            onClick={() => setActiveTab('productos')}
          >
            <Package size={17} />
            <span>Productos ({products.length})</span>
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'salones' ? 'active' : ''}`}
            onClick={() => setActiveTab('salones')}
          >
            <Building2 size={17} />
            <span>Salones de Eventos ({venues.length})</span>
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'rutas' ? 'active' : ''}`}
            onClick={() => setActiveTab('rutas')}
          >
            <MapPin size={17} />
            <span>Rutas y Cobertura ({routes.length})</span>
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'config' ? 'active' : ''}`}
            onClick={() => setActiveTab('config')}
          >
            <Settings size={17} />
            <span>Configuración General</span>
          </button>
        </div>

        {/* ===================== TAB: PRODUCTOS ===================== */}
        {activeTab === 'productos' && (
          <>
            <div className="admin-card">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', margin: '0 0 0.2rem' }}>
                    {editingProductId ? 'Editar Producto' : 'Nuevo Producto TostyArandas'}
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                    Administra frituras, presentaciones, precios visibles y fotos de estudio.
                  </p>
                </div>

                <button
                  type="button"
                  className="btn btn-call btn-sm"
                  disabled={busyAction}
                  onClick={handleSeedProducts}
                >
                  <Database size={16} />
                  <span>Cargar Productos de Prueba</span>
                </button>
              </div>

              <form onSubmit={handleProductSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-grid-2">
                  <div className="form-field">
                    <label>Nombre del producto *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej. Papas Caseras con Sal de Mar"
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label>Categoría *</label>
                    <select
                      className="form-select"
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    >
                      {ADMIN_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-field">
                    <label>Presentación / Peso *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej. Bolsa 250 g / Mayoreo 1 kg"
                      value={productForm.weight}
                      onChange={(e) => setProductForm({ ...productForm, weight: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label>Etiqueta destacada (opcional)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej. Más Vendido, Picositas, 500 Personas"
                      value={productForm.tag}
                      onChange={(e) => setProductForm({ ...productForm, tag: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-field">
                    <label>Precio Menudeo ($ MXN)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-input"
                      placeholder="Ej. 45"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Precio Mayoreo ($ MXN)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-input"
                      placeholder="Ej. 145"
                      value={productForm.wholesalePrice}
                      onChange={(e) =>
                        setProductForm({ ...productForm, wholesalePrice: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Descripción apetitosa *</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    placeholder="Describe sabor, textura crujiente y ocasiones ideales..."
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({ ...productForm, description: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Fotografía del producto</label>
                  <div
                    className={`image-upload-zone ${isDraggingImage ? 'dragging' : ''}`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(true);
                    }}
                    onDragLeave={() => setIsDraggingImage(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(false);
                      const droppedFile = e.dataTransfer?.files?.[0];
                      if (droppedFile) handleImageFileSelected(droppedFile);
                    }}
                  >
                    <input
                      ref={fileInputRef}
                      id="product-image-upload"
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageFileSelected(file);
                      }}
                    />

                    <div className="image-upload-inner">
                      <div className="image-upload-preview">
                        {productForm.imageUrl ? (
                          <img src={productForm.imageUrl} alt="Vista previa del producto" />
                        ) : (
                          <ImageIcon size={32} />
                        )}
                      </div>

                      <div className="image-upload-controls">
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={uploadingImage}
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <Upload size={15} />
                            <span>
                              {uploadingImage
                                ? 'Subiendo foto...'
                                : productForm.imageUrl
                                  ? 'Cambiar foto desde dispositivo'
                                  : 'Subir foto desde dispositivo'}
                            </span>
                          </button>

                          {productForm.imageUrl && (
                            <button
                              type="button"
                              className="btn btn-call btn-sm"
                              disabled={uploadingImage}
                              onClick={() =>
                                setProductForm((prev) => ({ ...prev, imageUrl: '' }))
                              }
                            >
                              <X size={15} />
                              <span>Quitar foto</span>
                            </button>
                          )}
                        </div>

                        <p className="image-upload-hint">
                          Sube una foto desde tu celular o computadora (JPG, PNG o WEBP) o arrástrala
                          aquí. Se optimiza automáticamente para cargar rápido en el catálogo.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={productForm.showPrice}
                    onChange={(e) =>
                      setProductForm({ ...productForm, showPrice: e.target.checked })
                    }
                  />
                  <span>Mostrar insignia de precio en la tarjeta del catálogo público</span>
                </label>

                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={busyAction || uploadingImage}
                  >
                    <Plus size={17} />
                    <span>{editingProductId ? 'Guardar Cambios' : 'Agregar Producto'}</span>
                  </button>
                  {editingProductId && (
                    <button
                      type="button"
                      className="btn btn-call"
                      onClick={() => {
                        setEditingProductId(null);
                        setProductForm(EMPTY_PRODUCT);
                      }}
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-display)', margin: '0 0 1rem' }}>
                Catálogo Actual ({products.length})
              </h3>
              <div className="admin-list-table">
                {products.map((item) => (
                  <div key={item.id} className="admin-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flex: 1, minWidth: '220px' }}>
                      <img
                        src={item.imageUrl || '/images/papas-clasicas.jpg'}
                        alt={item.name}
                        className="admin-row-thumb"
                      />
                      <div>
                        <div style={{ fontWeight: 800 }}>{item.name}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                          {item.category} · {item.weight}
                        </div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-accent-orange)' }}>
                          Menudeo: ${item.price || 0} · Mayoreo: ${item.wholesalePrice || 0} ·{' '}
                          {item.showPrice ? 'Precio visible' : 'Precio oculto'}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-call btn-sm"
                        title={item.showPrice ? 'Ocultar precio' : 'Mostrar precio'}
                        onClick={() => handleToggleProductPrice(item)}
                      >
                        {item.showPrice ? <Eye size={15} /> : <EyeOff size={15} />}
                        <span>{item.showPrice ? 'Visible' : 'Oculto'}</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-call btn-sm"
                        onClick={() => {
                          setEditingProductId(item.id);
                          setProductForm({ ...EMPTY_PRODUCT, ...item });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        <Pencil size={15} />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-call btn-sm"
                        style={{ color: 'var(--color-danger)' }}
                        onClick={() => handleDeleteProduct(item.id, item.name)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ===================== TAB: SALONES DE EVENTOS ===================== */}
        {activeTab === 'salones' && (
          <>
            <div className="admin-card">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
                  {editingVenueId ? 'Editar Salón de Eventos' : 'Agregar Salón de Fiestas'}
                </h2>
                <button type="button" className="btn btn-call btn-sm" onClick={handleSeedVenuesRoutes}>
                  <Database size={15} />
                  <span>Restaurar Ejemplos</span>
                </button>
              </div>

              <form onSubmit={handleVenueSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-grid-2">
                  <div className="form-field">
                    <label>Nombre del salón *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej. Salón Hacienda Los Altos"
                      value={venueForm.name}
                      onChange={(e) => setVenueForm({ ...venueForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label>Municipio / Localidad *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej. Arandas, Jal."
                      value={venueForm.municipality}
                      onChange={(e) => setVenueForm({ ...venueForm, municipality: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-field">
                    <label>Capacidad aproximada</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej. Hasta 800 invitados"
                      value={venueForm.capacity}
                      onChange={(e) => setVenueForm({ ...venueForm, capacity: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Tipos de eventos</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej. Bodas y XV Años"
                      value={venueForm.eventTypes}
                      onChange={(e) => setVenueForm({ ...venueForm, eventTypes: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label>Nota destacada</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Ej. Entregas semanales para mesas de botanas."
                    value={venueForm.highlight}
                    onChange={(e) => setVenueForm({ ...venueForm, highlight: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  <button type="submit" className="btn btn-primary" disabled={busyAction}>
                    <Save size={16} />
                    <span>{editingVenueId ? 'Guardar Cambios' : 'Agregar Salón'}</span>
                  </button>
                  {editingVenueId && (
                    <button
                      type="button"
                      className="btn btn-call"
                      onClick={() => {
                        setEditingVenueId(null);
                        setVenueForm(EMPTY_VENUE);
                      }}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-display)', margin: '0 0 1rem' }}>
                Salones Registrados ({venues.length})
              </h3>
              <div className="admin-list-table">
                {venues.map((v) => (
                  <div key={v.id} className="admin-row">
                    <div>
                      <div style={{ fontWeight: 800 }}>{v.name}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                        {v.municipality} · {v.capacity} · {v.eventTypes}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <button
                        type="button"
                        className="btn btn-call btn-sm"
                        onClick={() => {
                          setEditingVenueId(v.id);
                          setVenueForm({ ...EMPTY_VENUE, ...v });
                        }}
                      >
                        <Pencil size={15} />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-call btn-sm"
                        style={{ color: 'var(--color-danger)' }}
                        onClick={() => handleDeleteVenue(v.id, v.name)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ===================== TAB: RUTAS Y COBERTURA ===================== */}
        {activeTab === 'rutas' && (
          <>
            {/* Gestor del Mapa Interactivo 2.5D (Jalisco, Guanajuato y Michoacán) */}
            <div className="admin-card">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  marginBottom: '1rem',
                }}
              >
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', margin: '0 0 0.2rem' }}>
                    Cobertura por Municipio — Mapa 2.5D (3 Estados)
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                    Activa o pausa municipios y edita notas o rancherías visibles al pasar el cursor
                    en el mapa de Jalisco, Guanajuato y Michoacán.
                  </p>
                </div>

                <button
                  type="button"
                  className="btn btn-call btn-sm"
                  disabled={busyAction}
                  onClick={handleSeedCoverage}
                >
                  <Database size={15} />
                  <span>Sincronizar Cobertura Base</span>
                </button>
              </div>

              <div className="quick-chips" style={{ marginBottom: '1rem' }}>
                {[
                  { id: 'todos', label: `Todos (${coverageList.length})` },
                  {
                    id: 'jalisco',
                    label: `Jalisco (${coverageList.filter((c) => c.stateId === 'jalisco').length})`,
                  },
                  {
                    id: 'guanajuato',
                    label: `Guanajuato (${coverageList.filter((c) => c.stateId === 'guanajuato').length})`,
                  },
                  {
                    id: 'michoacan',
                    label: `Michoacán (${coverageList.filter((c) => c.stateId === 'michoacan').length})`,
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`quick-chip ${coverageStateFilter === tab.id ? 'active' : ''}`}
                    onClick={() => setCoverageStateFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="admin-list-table">
                {coverageList
                  .filter(
                    (c) => coverageStateFilter === 'todos' || c.stateId === coverageStateFilter
                  )
                  .map((item) => {
                    const isEditing = editingCoverageId === item.id;
                    return (
                      <div key={item.id} className="admin-row" style={{ alignItems: 'flex-start' }}>
                        <div style={{ flex: '1 1 280px' }}>
                          <div style={{ fontWeight: 800 }}>
                            {item.name}{' '}
                            <span
                              style={{
                                fontSize: '0.76rem',
                                fontWeight: 800,
                                color: 'var(--color-accent-orange)',
                                marginLeft: '0.35rem',
                              }}
                            >
                              · {item.stateName}
                            </span>
                          </div>
                          {!isEditing ? (
                            <>
                              {item.localities?.length > 0 ? (
                                <div className="quick-chips" style={{ marginTop: '0.35rem' }}>
                                  {item.localities.map((loc) => (
                                    <span
                                      key={loc}
                                      className="quick-chip"
                                      style={{ fontSize: '0.72rem', cursor: 'default' }}
                                    >
                                      {loc}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <div
                                  style={{
                                    fontSize: '0.8rem',
                                    color: 'var(--color-text-muted)',
                                    marginTop: '0.15rem',
                                  }}
                                >
                                  Sin delegaciones o rancherías adicionales registradas
                                </div>
                              )}
                            </>
                          ) : (
                            <div
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.55rem',
                                marginTop: '0.5rem',
                              }}
                            >
                              <input
                                type="text"
                                className="form-input"
                                placeholder="Delegaciones / rancherías separadas por coma (ej. Capilla de Guadalupe, Pegueros)"
                                value={coverageDraft.localitiesText}
                                onChange={(e) =>
                                  setCoverageDraft((prev) => ({
                                    ...prev,
                                    localitiesText: e.target.value,
                                  }))
                                }
                              />
                              <div style={{ display: 'flex', gap: '0.45rem' }}>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  disabled={busyAction}
                                  onClick={() => handleSaveCoverageNotes(item)}
                                >
                                  <Save size={14} />
                                  <span>Guardar</span>
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-call btn-sm"
                                  onClick={() => setEditingCoverageId(null)}
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className={`btn btn-sm ${item.covered ? 'btn-whatsapp' : 'btn-call'}`}
                            onClick={() => handleToggleCoverage(item)}
                          >
                            {item.covered ? <Eye size={14} /> : <EyeOff size={14} />}
                            <span>{item.covered ? 'Cubierto' : 'Pausado'}</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-call btn-sm"
                            onClick={() => {
                              setEditingCoverageId(item.id);
                              setCoverageDraft({
                                notes: '',
                                localitiesText: (item.localities || []).join(', '),
                              });
                            }}
                          >
                            <Pencil size={14} />
                            <span>Localidades</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="admin-card">
              <h2 style={{ fontFamily: 'var(--font-display)', margin: '0 0 0.25rem' }}>
                {editingRouteId ? 'Editar Tarjeta de Cobertura' : 'Agregar Tarjeta de Cobertura'}
              </h2>
              <p style={{ margin: '0 0 1rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                Agrupa municipios y localidades/rancherías visibles junto al mapa (sin días ni horarios).
              </p>
              <form onSubmit={handleRouteSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-grid-2">
                  <div className="form-field">
                    <label>Estado *</label>
                    <select
                      className="form-select"
                      value={routeForm.state}
                      onChange={(e) => setRouteForm({ ...routeForm, state: e.target.value })}
                    >
                      <option value="Jalisco">Jalisco</option>
                      <option value="Guanajuato">Guanajuato</option>
                      <option value="Michoacán">Michoacán</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Nombre de la zona / municipio *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej. Los Altos Sur"
                      value={routeForm.zone}
                      onChange={(e) => setRouteForm({ ...routeForm, zone: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Municipios y localidades / rancherías incluidas (separadas por coma) *</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    placeholder="Ej. Arandas, Tepatitlán de Morelos, Capilla de Guadalupe, Pegueros, San José de Gracia"
                    value={routeForm.localities}
                    onChange={(e) => setRouteForm({ ...routeForm, localities: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  <button type="submit" className="btn btn-primary" disabled={busyAction}>
                    <Save size={16} />
                    <span>{editingRouteId ? 'Guardar Cambios' : 'Agregar Zona'}</span>
                  </button>
                  {editingRouteId && (
                    <button
                      type="button"
                      className="btn btn-call"
                      onClick={() => {
                        setEditingRouteId(null);
                        setRouteForm(EMPTY_ROUTE);
                      }}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-display)', margin: '0 0 1rem' }}>
                Zonas de Cobertura Configuradas ({routes.length})
              </h3>
              <div className="admin-list-table">
                {routes.map((r) => {
                  const locs = Array.isArray(r.localities)
                    ? r.localities
                    : typeof r.localities === 'string'
                      ? r.localities
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean)
                      : [];
                  return (
                    <div key={r.id} className="admin-row">
                      <div style={{ flex: '1 1 280px' }}>
                        <div style={{ fontWeight: 800 }}>
                          {r.zone}{' '}
                          <span style={{ color: 'var(--color-accent-orange)', fontSize: '0.8rem' }}>
                            · {r.state || 'Jalisco'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.83rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
                          {locs.join(', ')}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.45rem' }}>
                        <button
                          type="button"
                          className="btn btn-call btn-sm"
                          onClick={() => {
                            setEditingRouteId(r.id);
                            setRouteForm({
                              state: r.state || 'Jalisco',
                              zone: r.zone || '',
                              localities: locs.join(', '),
                            });
                          }}
                        >
                          <Pencil size={15} />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-call btn-sm"
                          style={{ color: 'var(--color-danger)' }}
                          onClick={() => handleDeleteRoute(r.id, r.zone)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* ===================== TAB: CONFIGURACIÓN GENERAL ===================== */}
        {activeTab === 'config' && (
          <div className="admin-card">
            <h2 style={{ fontFamily: 'var(--font-display)', margin: '0 0 0.35rem' }}>
              Configuración General de TostyArandas
            </h2>
            <p style={{ margin: '0 0 1.25rem', fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
              Actualiza teléfono, WhatsApp, dirección de sucursal y horarios visibles en toda la web.
            </p>

            <form onSubmit={handleSettingsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-grid-2">
                <div className="form-field">
                  <label>Teléfono y WhatsApp (formato visible) *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={settingsForm.phoneDisplay}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, phoneDisplay: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-field">
                  <label>Insignia del Hero (banner principal)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={settingsForm.heroBadge}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, heroBadge: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Dirección de sucursal principal</label>
                <input
                  type="text"
                  className="form-input"
                  value={settingsForm.address}
                  onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label>Nota de entregas / sucursal secundaria</label>
                <input
                  type="text"
                  className="form-input"
                  value={settingsForm.secondaryBranch}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, secondaryBranch: e.target.value })
                  }
                />
              </div>

              <div className="form-grid-2">
                <div className="form-field">
                  <label>Horario entre semana y sábados</label>
                  <input
                    type="text"
                    className="form-input"
                    value={settingsForm.hoursWeekdays}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, hoursWeekdays: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Horario domingos y eventos</label>
                  <input
                    type="text"
                    className="form-input"
                    value={settingsForm.hoursSunday}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, hoursSunday: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-field">
                  <label>Facebook URL</label>
                  <input
                    type="url"
                    className="form-input"
                    value={settingsForm.facebookUrl}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Instagram URL</label>
                  <input
                    type="url"
                    className="form-input"
                    value={settingsForm.instagramUrl}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-field">
                <label>TikTok URL</label>
                <input
                  type="url"
                  className="form-input"
                  value={settingsForm.tiktokUrl}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, tiktokUrl: e.target.value })
                  }
                />
              </div>

              <div>
                <button type="submit" className="btn btn-primary" disabled={busyAction}>
                  <Save size={17} />
                  <span>Guardar Configuración</span>
                </button>
              </div>
            </form>

            {/* Kit descargable de logos para impresión, etiquetas, sellos y redes */}
            <hr
              style={{
                border: 'none',
                borderTop: '1.5px solid var(--color-border)',
                margin: '1.75rem 0 1.4rem',
              }}
            />
            <h3 style={{ fontFamily: 'var(--font-display)', margin: '0 0 0.25rem' }}>
              Kit de Logos TostyArandas (Etiquetas, Sellos e Impresión)
            </h3>
            <p style={{ margin: '0 0 1rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
              Descarga las versiones transparentes, sólidas y de contorno listas para bolsas kraft,
              stickers térmicos, mandiles y tarjetas de salones de fiestas.
            </p>
            <div className="logo-kit-grid">
              {[
                {
                  title: 'Personaje a Color',
                  desc: 'PNG transparente (redes, web y stickers)',
                  href: '/images/logo-transparent.png',
                  bg: '#FFFDF7',
                },
                {
                  title: 'Silueta Sólida Oscura',
                  desc: 'Sellos de goma y etiquetas kraft',
                  href: '/images/logo-variants/mascot-solid-dark.png',
                  bg: '#FFF6E0',
                },
                {
                  title: 'Contorno Oscuro',
                  desc: 'Impresión térmica y diseño minimalista',
                  href: '/images/logo-variants/mascot-outline-dark.png',
                  bg: '#FFC700',
                },
                {
                  title: 'Contorno Blanco',
                  desc: 'Fondos oscuros, mandiles y banners',
                  href: '/images/logo-variants/mascot-outline-white.png',
                  bg: '#1E1915',
                },
              ].map((asset) => (
                <a
                  key={asset.href}
                  href={asset.href}
                  download
                  className="logo-kit-card"
                >
                  <div className="logo-kit-thumb" style={{ background: asset.bg }}>
                    <img src={asset.href} alt={asset.title} loading="lazy" />
                  </div>
                  <div className="logo-kit-title">{asset.title}</div>
                  <div className="logo-kit-desc">{asset.desc}</div>
                </a>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
