import React from 'react';
import { Phone, MessageCircle, MapPin, Clock, Lock, Instagram, Facebook, Share2 } from 'lucide-react';

export default function Footer({
  settings,
  isDraftMode = false,
  onDraftAction,
  onOpenOrderModal,
  onGoAdmin,
}) {
  const telHref = `tel:+${settings.phoneRaw || '523481046705'}`;
  const waHref = `https://wa.me/${settings.whatsappNumber || '523481046705'}?text=${encodeURIComponent(
    '¡Hola TostyArandas! Quisiera información sobre sus frituras y paquetes.'
  )}`;

  const guardLink = (kind) => (e) => {
    if (isDraftMode) {
      e.preventDefault();
      onDraftAction?.(kind);
    }
  };

  return (
    <footer id="contacto" className="site-footer">
      <img
        src="/images/logo-variants/mascot-outline-yellow.png"
        alt=""
        aria-hidden="true"
        className="section-watermark footer-watermark"
        loading="lazy"
        decoding="async"
      />
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="footer-grid">
          <div>
            <div className="brand-logo" style={{ marginBottom: '0.9rem' }}>
              <span className="brand-mark brand-mark-mascot" aria-hidden="true">
                <img
                  src="/images/logo-variants/mascot-nav.png"
                  alt=""
                  width="44"
                  height="37"
                  loading="lazy"
                  decoding="async"
                />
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
              <a href={telHref} className="btn btn-primary btn-sm" onClick={guardLink('call')}>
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
                  <a
                    href={telHref}
                    style={{ color: 'var(--color-primary-yellow)', fontWeight: 700 }}
                    onClick={guardLink('call')}
                  >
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
                onClick={guardLink('social')}
              >
                <Facebook size={14} />
                Facebook
              </a>
              <a
                href={settings.instagramUrl || 'https://instagram.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="social-pill"
                onClick={guardLink('social')}
              >
                <Instagram size={14} />
                Instagram
              </a>
              <a
                href={settings.tiktokUrl || 'https://tiktok.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="social-pill"
                onClick={guardLink('social')}
              >
                <Share2 size={14} />
                TikTok
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="social-pill"
                onClick={guardLink('whatsapp')}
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
              if (isDraftMode) {
                onDraftAction?.('admin');
              } else {
                onGoAdmin();
              }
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
