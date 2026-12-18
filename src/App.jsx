import React, { useState, useEffect, Suspense, lazy } from 'react';
import { ArrowLeft, Eye } from 'lucide-react';
import HomePage from './pages/HomePage';
import { isDraftMode, applyDraftRobotsMeta } from './config/draftMode';

// Carga diferida del panel administrativo (evita cargar Firebase Auth y Storage en el catálogo público)
const AdminPage = lazy(() => import('./pages/AdminPage'));

function isAdminPath(pathname) {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    applyDraftRobotsMeta();
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (to) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
      setPathname(to);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  if (isAdminPath(pathname)) {
    if (isDraftMode) {
      return (
        <div className="admin-login-page">
          <div className="admin-login-card" style={{ textAlign: 'center' }}>
            <div
              className="brand-mark brand-mark-mascot"
              style={{ margin: '0 auto 0.95rem', width: '74px', height: '74px' }}
            >
              <img
                src="/images/logo-variants/mascot-nav.png"
                alt="TostyArandas"
                width="68"
                height="58"
              />
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.78rem',
                fontWeight: 800,
                color: 'var(--color-accent-orange)',
                background: 'var(--color-bg-warm)',
                padding: '0.3rem 0.75rem',
                borderRadius: '99px',
                marginBottom: '0.75rem',
              }}
            >
              <Eye size={14} />
              <span>Borrador Visual v1</span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', margin: '0 0 0.4rem' }}>
              Panel Administrativo Deshabilitado en Borrador
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', margin: '0 0 1.25rem' }}>
              Esta vista previa está diseñada únicamente para revisar estructura, colores y
              navegación. El panel <code>/admin</code> se activará en la versión final.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => navigate('/')}
            >
              <ArrowLeft size={16} />
              <span>Volver a la vista previa</span>
            </button>
          </div>
        </div>
      );
    }

    return (
      <Suspense
        fallback={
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
        }
      >
        <AdminPage onNavigateHome={() => navigate('/')} />
      </Suspense>
    );
  }

  return <HomePage onNavigateAdmin={() => navigate('/admin')} />;
}
