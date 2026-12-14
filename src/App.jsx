import React, { useState, useEffect, Suspense, lazy } from 'react';
import HomePage from './pages/HomePage';

// Carga diferida del panel administrativo (evita cargar Firebase Auth y Storage en el catálogo público)
const AdminPage = lazy(() => import('./pages/AdminPage'));

function isAdminPath(pathname) {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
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
    return (
      <Suspense
        fallback={
          <div className="admin-login-page">
            <p style={{ fontWeight: 700 }}>Cargando panel de administración...</p>
          </div>
        }
      >
        <AdminPage onNavigateHome={() => navigate('/')} />
      </Suspense>
    );
  }

  return <HomePage onNavigateAdmin={() => navigate('/admin')} />;
}
