import React, { useState, useMemo } from 'react';
import { MapPin, MessageCircle, Truck } from 'lucide-react';
import CoverageMap25D from './CoverageMap25D';
import {
  COMPILED_MUNICIPALITIES,
  COMPILED_LOCALITY_PINS,
} from '../data/compiledStatesMap';

function normalizeName(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export default function CoverageSection({
  routes,
  coverageList,
  settings,
  onVerifyCoverage,
}) {
  // Selección compartida entre el mapa 2.5D, el carrusel horizontal y las tarjetas de cobertura
  const [selectedTarget, setSelectedTarget] = useState({
    muniId: 'jal-tepatitlan-de-morelos',
    pinId: null,
  });

  // Lookup acento-insensible para conectar chips de tarjetas -> rebanadas/pines del mapa 2.5D
  const locationLookup = useMemo(() => {
    const map = new Map();
    COMPILED_MUNICIPALITIES.forEach((m) => {
      map.set(normalizeName(m.name), { muniId: m.id, pinId: null });
    });
    COMPILED_LOCALITY_PINS.forEach((p) => {
      map.set(normalizeName(p.name), {
        muniId: p.parentMunicipalityId,
        pinId: p.id,
      });
    });
    return map;
  }, []);

  const activeNameNormalized = useMemo(() => {
    if (selectedTarget.pinId) {
      const pin = COMPILED_LOCALITY_PINS.find((p) => p.id === selectedTarget.pinId);
      if (pin) return normalizeName(pin.name);
    }
    const muni = COMPILED_MUNICIPALITIES.find((m) => m.id === selectedTarget.muniId);
    return muni ? normalizeName(muni.name) : '';
  }, [selectedTarget]);

  const handleRouteLocalityClick = (localityName) => {
    const target = locationLookup.get(normalizeName(localityName));
    if (target) {
      setSelectedTarget({ ...target });
      // En móvil desplazamos suavemente hacia el mapa si el usuario tocó una tarjeta abajo
      if (typeof window !== 'undefined' && window.innerWidth < 1040) {
        const mapEl = document.getElementById('cobertura-mapa-25d');
        mapEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } else {
      onVerifyCoverage(localityName);
    }
  };

  const quickCoverageWa = () => {
    const number = settings.whatsappNumber || '523481046705';
    const text =
      '¡Hola TostyArandas! Quiero verificar cobertura de entrega a mi domicilio / salón de fiestas o ranchería. ¿Me pueden apoyar?';
    window.open(
      `https://wa.me/${number}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <section id="cobertura" className="coverage-section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Truck size={14} />
            Cobertura Regional
          </span>
          <h2 className="section-title">
            Llegamos a Jalisco, Guanajuato y Michoacán
          </h2>
          <p className="section-subtitle">
            Entregamos en municipios, delegaciones y rancherías de <strong>Jalisco</strong>,{' '}
            <strong>Guanajuato</strong> y <strong>Michoacán</strong>. Toca cualquier lugar para
            resaltarlo en el mapa y cotizar tu pedido.
          </p>
        </div>

        <div className="coverage-layout">
          {/* Mapa interactivo 2.5D con filtro de estados, carrusel sincronizado y tarjeta de detalle */}
          <div id="cobertura-mapa-25d">
            <CoverageMap25D
              coverageList={coverageList}
              selectedTarget={selectedTarget}
              onSelectTarget={setSelectedTarget}
              onQuoteLocation={(loc) => onVerifyCoverage(loc)}
            />
          </div>

          {/* Tarjetas limpias de cobertura: SOLO municipios y localidades/rancherías (sin días ni horarios) */}
          <div className="routes-grid">
            {routes.map((route) => {
              const localitiesList = Array.isArray(route.localities)
                ? route.localities
                : typeof route.localities === 'string'
                  ? route.localities
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                  : [];

              return (
                <article key={route.id} className="route-card">
                  <div className="route-card-top">
                    <h3 className="route-zone">{route.zone}</h3>
                    <span className="route-status">{route.state || 'Jalisco'}</span>
                  </div>

                  {localitiesList.length > 0 && (
                    <div className="route-locality-chips">
                      {localitiesList.map((loc) => {
                        const isActive = normalizeName(loc) === activeNameNormalized;
                        return (
                          <button
                            key={loc}
                            type="button"
                            className={`route-locality-btn ${isActive ? 'active' : ''}`}
                            onClick={() => handleRouteLocalityClick(loc)}
                          >
                            <MapPin size={12} />
                            <span>{loc}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}

            <div
              className="route-card"
              style={{
                background: 'linear-gradient(135deg, #FFF8E6 0%, #FFEBC6 100%)',
                borderColor: 'rgba(255, 107, 0, 0.35)',
              }}
            >
              <h3 className="route-zone" style={{ marginBottom: '0.35rem' }}>
                ¿Tu salón o ranchería no aparece aquí?
              </h3>
              <p className="route-notes" style={{ marginBottom: '0.9rem' }}>
                Escríbenos por WhatsApp al <strong>{settings.phoneDisplay || '348 104 6705'}</strong>{' '}
                para confirmar envío a comunidades cercanas en Jalisco, Guanajuato o Michoacán.
              </p>
              <button type="button" className="btn btn-whatsapp btn-sm" onClick={quickCoverageWa}>
                <MessageCircle size={15} />
                <span>Consultar mi localidad por WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
