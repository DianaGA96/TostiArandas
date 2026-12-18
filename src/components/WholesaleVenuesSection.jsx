import React from 'react';
import { CheckCircle2, PartyPopper, Phone, MessageCircle, Building2, Users } from 'lucide-react';
import { EVENT_PACKAGES } from '../data/mockSeedData';

export default function WholesaleVenuesSection({
  venues,
  settings,
  isDraftMode = false,
  onDraftAction,
  onSelectEventPackage,
}) {
  const telHref = `tel:+${settings.phoneRaw || '523481046705'}`;

  return (
    <section id="mayoreo" className="wholesale-section">
      <img
        src="/images/logo-variants/mascot-outline-white.png"
        alt=""
        aria-hidden="true"
        className="section-watermark wholesale-watermark-left"
        loading="lazy"
        decoding="async"
      />
      <img
        src="/images/logo-variants/mascot-outline-white.png"
        alt=""
        aria-hidden="true"
        className="section-watermark wholesale-watermark-right"
        loading="lazy"
        decoding="async"
      />
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="section-header">
          <span className="section-eyebrow">
            <PartyPopper size={14} />
            Mayoreo y Eventos
          </span>
          <h2 className="section-title">Abastecemos bodas, XV años y eventos masivos</h2>
          <p className="section-subtitle">
            Producción fresca bajo pedido con entrega directa en salones de fiestas, terrazas y
            ranchos. Desde reuniones de <strong>100 personas</strong> hasta eventos de{' '}
            <strong>1,000+ invitados</strong>.
          </p>
        </div>

        <div className="event-tiers-grid">
          {EVENT_PACKAGES.map((pkg) => (
            <article
              key={pkg.id}
              className={`tier-card ${pkg.highlight ? 'highlighted' : ''}`}
            >
              {pkg.highlight && (
                <img
                  src="/images/logo-variants/mascot-nav.png"
                  alt=""
                  aria-hidden="true"
                  className="tier-peeking-mascot"
                  width="78"
                  height="66"
                  loading="lazy"
                  decoding="async"
                />
              )}
              <span className="tier-badge">{pkg.badge}</span>
              <div className="tier-guests">{pkg.guests}</div>
              <h3 className="tier-title">{pkg.title}</h3>
              <p className="tier-subtitle">{pkg.subtitle}</p>

              <ul className="tier-list">
                {pkg.includes.map((point) => (
                  <li key={point}>
                    <CheckCircle2 size={17} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className={`btn btn-block ${pkg.highlight ? 'btn-primary' : 'btn-whatsapp'}`}
                onClick={() => onSelectEventPackage(pkg.guests)}
              >
                <MessageCircle size={17} />
                <span>Cotizar para {pkg.guests}</span>
              </button>
            </article>
          ))}
        </div>

        {/* Salones de fiestas donde hemos entregado */}
        <div className="venues-block">
          <div className="venues-header">
            <div>
              <h3>Salones de Fiestas donde hemos entregado</h3>
              <p>
                Organizadores y salones en Arandas, Tepatitlán y comunidades de Los Altos confían en
                la frescura y puntualidad de TostyArandas.
              </p>
            </div>

            <a
              href={telHref}
              className="btn btn-primary btn-sm"
              onClick={(e) => {
                if (isDraftMode) {
                  e.preventDefault();
                  onDraftAction?.('call');
                }
              }}
            >
              <Phone size={16} />
              <span>Atención a Organizadores: {settings.phoneDisplay || '348 104 6705'}</span>
            </a>
          </div>

          <div className="venues-grid">
            {venues.map((venue) => (
              <div key={venue.id} className="venue-card">
                <div className="venue-top">
                  <h4 className="venue-name">
                    <Building2
                      size={15}
                      style={{ display: 'inline', marginRight: '6px', color: 'var(--color-primary-yellow)' }}
                    />
                    {venue.name}
                  </h4>
                  <span className="venue-muni">{venue.municipality}</span>
                </div>
                <div className="venue-meta">
                  <Users size={13} style={{ display: 'inline', marginRight: '5px' }} />
                  {venue.capacity} · {venue.eventTypes}
                </div>
                {venue.highlight && <p className="venue-note">{venue.highlight}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
