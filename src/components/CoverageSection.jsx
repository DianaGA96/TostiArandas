import React from 'react';
import { MapPin, Calendar, Clock, MessageCircle, Truck } from 'lucide-react';

export default function CoverageSection({ routes, settings, onVerifyCoverage }) {
  const quickCoverageWa = () => {
    const number = settings.whatsappNumber || '523481046705';
    const text =
      '¡Hola TostyArandas! Quiero verificar cobertura de entrega a mi domicilio / salón de fiestas o ranchería. ¿Me pueden apoyar?';
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="cobertura" className="coverage-section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Truck size={14} />
            Cobertura y Rutas de Entrega
          </span>
          <h2 className="section-title">Llegamos a Arandas, Tepatitlán y rancherías cercanas</h2>
          <p className="section-subtitle">
            Contamos con rutas activas semanales y entregas especiales programadas directo en tu
            evento, salón o comunidad rural de Los Altos de Jalisco.
          </p>
        </div>

        <div className="coverage-layout">
          {/* Mapa ilustrado interactivo de Los Altos de Jalisco */}
          <div className="coverage-map-card">
            <h3 className="coverage-map-title">Mapa de Cobertura — Los Altos de Jalisco</h3>
            <p className="coverage-map-sub">
              Centro de producción y despacho en <strong>Arandas</strong> con cobertura regional.
            </p>

            <div className="coverage-svg-wrap">
              <svg
                viewBox="0 0 520 340"
                width="100%"
                role="img"
                aria-label="Mapa ilustrado de rutas de entrega TostyArandas en Arandas, Tepatitlán y rancherías"
              >
                <defs>
                  <radialGradient id="arandasPulse" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#FFC700" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Fondo sutil topográfico */}
                <rect x="0" y="0" width="520" height="340" rx="18" fill="#FFF9EA" />
                <path
                  d="M20,275 Q140,225 255,260 T500,220"
                  fill="none"
                  stroke="#F4DFB0"
                  strokeWidth="2"
                />
                <path
                  d="M15,110 Q160,150 300,90 T505,120"
                  fill="none"
                  stroke="#F4DFB0"
                  strokeWidth="2"
                />

                {/* Radio de alcance desde Arandas */}
                <circle cx="290" cy="180" r="128" fill="url(#arandasPulse)" />
                <circle
                  cx="290"
                  cy="180"
                  r="118"
                  fill="none"
                  stroke="#FF6B00"
                  strokeOpacity="0.28"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                />

                {/* Rutas conectando Arandas -> Tepa y rancherías */}
                <path
                  d="M290,180 Q210,168 118,148"
                  fill="none"
                  stroke="#E84E0F"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="8 6"
                />
                <path
                  d="M290,180 Q240,120 205,78"
                  fill="none"
                  stroke="#FF6B00"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="6 6"
                />
                <path
                  d="M290,180 Q365,130 412,92"
                  fill="none"
                  stroke="#FF6B00"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="6 6"
                />
                <path
                  d="M290,180 Q355,235 404,262"
                  fill="none"
                  stroke="#FBB03B"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="6 6"
                />
                <path
                  d="M290,180 Q225,240 162,268"
                  fill="none"
                  stroke="#FBB03B"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="6 6"
                />

                {/* Nodo: Tepatitlán (Tepa) */}
                <g transform="translate(118, 148)">
                  <circle r="13" fill="#FFC700" stroke="#1E1915" strokeWidth="3" />
                  <circle r="5" fill="#E84E0F" />
                  <rect x="-56" y="-44" width="112" height="24" rx="12" fill="#1E1915" />
                  <text
                    x="0"
                    y="-28"
                    textAnchor="middle"
                    fill="#FFC700"
                    fontSize="11.5"
                    fontWeight="800"
                  >
                    Tepatitlán (Tepa)
                  </text>
                </g>

                {/* Nodo: San Ignacio Cerro Gordo */}
                <g transform="translate(205, 78)">
                  <circle r="8.5" fill="#FF6B00" stroke="#fff" strokeWidth="2.5" />
                  <text
                    x="0"
                    y="-15"
                    textAnchor="middle"
                    fill="#1E1915"
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    San Ignacio C. G.
                  </text>
                </g>

                {/* Nodo: Santa María del Valle */}
                <g transform="translate(412, 92)">
                  <circle r="8.5" fill="#FF6B00" stroke="#fff" strokeWidth="2.5" />
                  <text
                    x="0"
                    y="-15"
                    textAnchor="middle"
                    fill="#1E1915"
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    Santa María del Valle
                  </text>
                </g>

                {/* Nodo: Santiaguito */}
                <g transform="translate(404, 262)">
                  <circle r="8.5" fill="#FBB03B" stroke="#1E1915" strokeWidth="2" />
                  <text
                    x="0"
                    y="23"
                    textAnchor="middle"
                    fill="#1E1915"
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    Santiaguito y Ranchos
                  </text>
                </g>

                {/* Nodo: El Nacimiento / Rancherías */}
                <g transform="translate(162, 268)">
                  <circle r="8.5" fill="#FBB03B" stroke="#1E1915" strokeWidth="2" />
                  <text
                    x="0"
                    y="23"
                    textAnchor="middle"
                    fill="#1E1915"
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    El Nacimiento y Zona Rural
                  </text>
                </g>

                {/* Nodo Principal: ARANDAS */}
                <g transform="translate(290, 180)">
                  <circle r="18" fill="#E84E0F" stroke="#fff" strokeWidth="4" />
                  <circle r="7" fill="#FFC700" />
                  <rect x="-52" y="24" width="104" height="26" rx="13" fill="#E84E0F" />
                  <text
                    x="0"
                    y="41"
                    textAnchor="middle"
                    fill="#FFFDF7"
                    fontSize="12.5"
                    fontWeight="800"
                  >
                    ARANDAS (Base)
                  </text>
                </g>
              </svg>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="btn btn-whatsapp btn-sm" onClick={quickCoverageWa}>
                <MessageCircle size={16} />
                <span>Verificar mi comunidad por WhatsApp</span>
              </button>
              <button
                type="button"
                className="btn btn-call btn-sm"
                onClick={() => onVerifyCoverage()}
              >
                <MapPin size={16} />
                <span>Programar entrega</span>
              </button>
            </div>
          </div>

          {/* Tarjetas dinámicas de rutas */}
          <div className="routes-grid">
            {routes.map((route) => (
              <article key={route.id} className="route-card">
                <div className="route-card-top">
                  <h3 className="route-zone">{route.zone}</h3>
                  <span className="route-status">{route.status || 'Ruta Activa'}</span>
                </div>

                <div className="route-details">
                  <span>
                    <MapPin size={15} color="var(--color-primary-orange)" />
                    {route.municipality}
                  </span>
                  <span>
                    <Calendar size={15} color="var(--color-primary-orange)" />
                    {route.days}
                  </span>
                  <span>
                    <Clock size={15} color="var(--color-primary-orange)" />
                    {route.schedule}
                  </span>
                </div>

                <p className="route-notes">{route.notes}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
