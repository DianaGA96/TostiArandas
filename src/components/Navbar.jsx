import React, { useState, useEffect } from 'react';
import { Phone, MessageCircle, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Inicio', href: '#inicio' },
  { label: 'Catálogo', href: '#catalogo' },
  { label: 'Mayoreo y Eventos', href: '#mayoreo' },
  { label: 'Cobertura', href: '#cobertura' },
  { label: 'Contacto', href: '#contacto' },
];

export default function Navbar({ settings, onOpenOrderModal }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const telHref = `tel:+${settings.phoneRaw || '523481046705'}`;

  return (
    <>
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container navbar-inner">
          <a href="#inicio" className="brand-logo" aria-label="TostyArandas Inicio">
            <span className="brand-mark" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
                <path
                  d="M6 16C6 9.5 11.2 5 17.5 6.2C23.4 7.3 26.8 13.1 25.4 18.8C24 24.4 17.8 27.6 12.1 25.8C8.3 24.6 6 20.6 6 16Z"
                  fill="#FFFDF7"
                  stroke="#E84E0F"
                  strokeWidth="2.2"
                />
                <circle cx="13" cy="13" r="1.6" fill="#FF6B00" />
                <circle cx="19" cy="14" r="1.4" fill="#E84E0F" />
                <circle cx="16" cy="19.5" r="1.7" fill="#FF6B00" />
                <circle cx="11.5" cy="18.5" r="1.2" fill="#FBB03B" />
              </svg>
            </span>
            <span className="brand-text-wrap">
              <span className="brand-name">
                Tosty<span>Arandas</span>
              </span>
              <span className="brand-tagline">Frituras y Botanas</span>
            </span>
          </a>

          <nav className="nav-links" aria-label="Navegación principal">
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <a href={telHref} className="btn btn-call btn-sm" title={`Llamar al ${settings.phoneDisplay}`}>
              <Phone size={16} />
              <span>Llamar Ahora</span>
            </a>
            <button
              type="button"
              className="btn btn-whatsapp btn-sm"
              onClick={() => onOpenOrderModal({})}
            >
              <MessageCircle size={16} />
              <span>Pedir por WhatsApp</span>
            </button>
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menú móvil"
          onClick={() => setMobileOpen(false)}
        >
          <div className="mobile-drawer-panel" onClick={(e) => e.stopPropagation()}>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="mobile-drawer-link"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <hr style={{ width: '100%', border: 'none', borderTop: '1px solid var(--color-border)', margin: '0.4rem 0' }} />
            <a href={telHref} className="btn btn-call btn-block">
              <Phone size={17} />
              <span>Llamar: {settings.phoneDisplay}</span>
            </a>
            <button
              type="button"
              className="btn btn-whatsapp btn-block"
              onClick={() => {
                setMobileOpen(false);
                onOpenOrderModal({});
              }}
            >
              <MessageCircle size={17} />
              <span>Cotizar por WhatsApp</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
