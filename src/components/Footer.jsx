import React from 'react';
import { Phone, MessageCircle, MapPin, Clock, Lock, Instagram, Facebook, Share2 } from 'lucide-react';

export default function Footer({ settings, onOpenOrderModal, onGoAdmin }) {
  const telHref = `tel:+${settings.phoneRaw || '523481046705'}`;
  const waHref = `https://wa.me/${settings.whatsappNumber || '523481046705'}?text=${encodeURIComponent(
    '¡Hola TostyArandas! Quisiera información sobre sus frituras y paquetes.'
  )}`;

  return (
    <footer id="contacto" className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-logo" style={{ marginBottom: '0.9rem' }}>
              <span className="brand-mark" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
                  <path
                    d="M6 16C6 9.5 11.2 5 17.5 6.2C23.4 7.3 26.8 13.1 25.4 18.8C24 24.4 17.8 27.6 12.1 25.8C8.3 24.6 6 20.6 6 16Z"
                    fill="#FFFDF7"
                    stroke="#E84E0F"
                    strokeWidth="2.2"
                  />
                  <circle cx="15" cy="15" r="2" fill="#FF6B00" />
                </svg>
              </span>
              <span className="brand-text-wrap">
                <span className="brand-name" style={{ color: '#fff' }}>
                  Tosty<span style={{ color: 'var(--color-primary-yellow)' }}>Arandas</span>
                </span>
                <span className="brand-tagline" style={{ color: '#c8bdb4' }}>
                  Frituras y Botanas Artesanales
                </span>
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#cfc5bd', margin: '0 0 1rem' }}>
              Crujido artesanal hecho en Arandas, Jalisco. Venta al menudeo y mayoreo para eventos,
              salones de fiestas, tiendas y celebraciones familiares.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <a href={telHref} className="btn btn-primary btn-sm">
                <Phone size={15} />
                <span>{settings.phoneDisplay || '348 104 6705'}</span>
              </a>
              <button
                type="button"
                className="btn btn-whatsapp btn-sm"
                onClick={() => onOpenOrderModal({})}
              >
                <MessageCircle size={15} />
                <span>WhatsApp</span>
              </button>
            </div>
          </div>

          <div>
            <h3 className="footer-heading">Sucursal y Entregas</h3>
            <ul className="footer-list">
              <li>
                <MapPin size={17} />
                <span>{settings.address}</span>
              </li>
              {settings.secondaryBranch && (
                <li>
                  <MapPin size={17} />
                  <span>{settings.secondaryBranch}</span>
                </li>
              )}
              <li>
                <Phone size={17} />
                <span>
                  Teléfono y WhatsApp:{' '}
                  <a href={telHref} style={{ color: 'var(--color-primary-yellow)', fontWeight: 700 }}>
                    {settings.phoneDisplay || '348 104 6705'}
                  </a>
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Horarios de Atención</h3>
            <ul className="footer-list">
              <li>
                <Clock size={17} />
                <span>{settings.hoursWeekdays}</span>
              </li>
              <li>
                <Clock size={17} />
                <span>{settings.hoursSunday}</span>
              </li>
            </ul>

            <h3 className="footer-heading" style={{ marginTop: '1.35rem', marginBottom: '0.5rem' }}>
              Redes Sociales
            </h3>
            <div className="social-row">
              <a
                href={settings.facebookUrl || 'https://facebook.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="social-pill"
              >
                <Facebook size={14} />
                Facebook
              </a>
              <a
                href={settings.instagramUrl || 'https://instagram.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="social-pill"
              >
                <Instagram size={14} />
                Instagram
              </a>
              <a
                href={settings.tiktokUrl || 'https://tiktok.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="social-pill"
              >
                <Share2 size={14} />
                TikTok
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="social-pill"
              >
                <MessageCircle size={14} />
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} TostyArandas. Todos los derechos reservados.</span>
          <a
            href="/admin"
            className="footer-admin-link"
            onClick={(e) => {
              e.preventDefault();
              onGoAdmin();
            }}
          >
            <Lock size={14} />
            <span>Acceso Administrador</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
