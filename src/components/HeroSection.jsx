import React from 'react';
import { Phone, MessageCircle, Sparkles, Flame, Truck, ArrowDown } from 'lucide-react';

export default function HeroSection({
  settings,
  isDraftMode = false,
  onDraftAction,
  onOpenOrderModal,
}) {
  const telHref = `tel:+${settings.phoneRaw || '523481046705'}`;

  return (
    <section id="inicio" className="hero">
      <div className="container hero-grid">
        <div>
          <div className="hero-badge">
            <Sparkles size={15} />
            <span>
              {settings.heroBadge || 'Menudeo y Mayoreo para Eventos · 100, 500 y 1,000+ personas'}
            </span>
          </div>

          <h1 className="hero-title">
            ¡El crujido <span className="hero-title-highlight">artesanal</span> que enciende tus fiestas!
          </h1>

          <p className="hero-subtitle">
            Frituras y botanas recién hechas en <strong>Arandas, Jalisco</strong>. Papas caseras,
            chicharrones de harina y más. Paquetes de mayoreo listos para tu reunión,
            boda o XV años en Arandas, Tepatitlán y rancherías.
          </p>

          <div className="hero-cta-group">
            <button
              type="button"
              className="btn btn-dark btn-lg"
              onClick={() => onOpenOrderModal({ orderType: 'Mayoreo / Evento' })}
            >
              <MessageCircle size={19} />
              <span>Armar Pedido por WhatsApp</span>
            </button>

            <a href="#catalogo" className="btn btn-outline-light btn-lg">
              <span>Ver Catálogo</span>
              <ArrowDown size={18} />
            </a>

            <a
              href={telHref}
              className="btn btn-call btn-lg"
              onClick={(e) => {
                if (isDraftMode) {
                  e.preventDefault();
                  onDraftAction?.('call');
                }
              }}
            >
              <Phone size={18} />
              <span>{settings.phoneDisplay || '348 104 6705'}</span>
            </a>
          </div>

          <div className="hero-stats">
            <div className="hero-stat-pill">
              <div className="hero-stat-value">100 a 1,000+</div>
              <div className="hero-stat-label">Invitados por evento</div>
            </div>
            <div className="hero-stat-pill">
              <div className="hero-stat-value">100% Fresco</div>
              <div className="hero-stat-label">Crujido del día</div>
            </div>
            <div className="hero-stat-pill">
              <div className="hero-stat-value">Los Altos</div>
              <div className="hero-stat-label">Arandas, Tepa y ranchos</div>
            </div>
          </div>
        </div>

        <div className="hero-visual-wrap">
          <div className="hero-image-card">
            <img
              src="/images/hero-snacks.jpg"
              alt="Frituras y botanas artesanales TostyArandas: papas caseras, chicharrones de harina y churritos con chile y limón"
              width="1152"
              height="864"
              decoding="async"
            />
          </div>

          <div className="hero-floating-tag top-right">
            <Flame size={18} color="#E84E0F" />
            <span>La botana más crujiente de los Altos de Jalisco</span>
          </div>

          <div className="hero-floating-tag bottom-left">
            <Truck size={18} color="#FFC700" />
            <span>Entrega directa a salones</span>
          </div>

          <img
            src="/images/logo-variants/mascot-nav.png"
            alt="Mascota oficial de TostyArandas"
            className="hero-mascot-companion"
            width="132"
            height="112"
            decoding="async"
          />
        </div>
      </div>

      <div className="hero-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
          <path
            d="M0,24 C320,86 640,0 960,44 C1180,74 1340,46 1440,28 L1440,80 L0,80 Z"
            fill="var(--color-bg-light)"
          />
        </svg>
      </div>
    </section>
  );
}
