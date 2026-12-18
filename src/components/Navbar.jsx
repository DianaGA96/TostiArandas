import React, { useState, useEffect } from 'react';
import { Phone, MessageCircle, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Inicio', href: '#inicio' },
  { label: 'Catálogo', href: '#catalogo' },
  { label: 'Mayoreo y Eventos', href: '#mayoreo' },
  { label: 'Cobertura', href: '#cobertura' },
  { label: 'Contacto', href: '#contacto' },
];

export default function Navbar({
  settings,
  isDraftMode = false,
  onDraftAction,
  onOpenOrderModal,
}) {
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
            <span className="brand-mark brand-mark-mascot" aria-hidden="true">
              <img
                src="/images/logo-variants/mascot-nav.png"
                alt=""
                width="44"
                height="37"
                decoding="async"
              />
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
            <a
              href={telHref}
              className="btn btn-call btn-sm"
              title={`Llamar al ${settings.phoneDisplay}`}
              onClick={(e) => {
                if (isDraftMode) {
                  e.preventDefault();
                  onDraftAction?.('call');
                }
              }}
            >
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
            <a
              href={telHref}
              className="btn btn-call btn-block"
              onClick={(e) => {
                if (isDraftMode) {
                  e.preventDefault();
                  setMobileOpen(false);
                  onDraftAction?.('call');
                }
              }}
            >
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
