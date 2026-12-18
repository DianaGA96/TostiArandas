import React, { useState, useMemo } from 'react';
import { MessageCircle, Truck, MapPin, ChevronDown } from 'lucide-react';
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

function parseLocalities(raw) {
  if (Array.isArray(raw)) return raw.map((s) => String(s).trim()).filter(Boolean);
  if (typeof raw === 'string') {
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export default function CoverageSection({
  routes = [],
  coverageList = [],
  settings,
  isDraftMode = false,
  onDraftAction,
  onVerifyCoverage,
}) {
  const [selectedTarget, setSelectedTarget] = useState({
    muniId: 'jal-tepatitlan-de-morelos',
    pinId: null,
    autoFocusState: false,
  });

  // Estado abierto/cerrado para las 3 listas desplegables con flecha en versión Web
  const [openAccordions, setOpenAccordions] = useState({
    'selector-altos-sur': false,
    'selector-altos-norte-cienega': false,
    'selector-gto-mich': false,
  });

  // Lookup acento-insensible para conectar listas/selectores con rebanadas/pines del mapa
  const locationLookup = useMemo(() => {
    const map = new Map();
    COMPILED_MUNICIPALITIES.forEach((m) => {
      map.set(normalizeName(m.name), { muniId: m.id, pinId: null, displayName: m.name });
    });
    COMPILED_LOCALITY_PINS.forEach((p) => {
      map.set(normalizeName(p.name), {
        muniId: p.parentMunicipalityId,
        pinId: p.id,
        displayName: p.name,
      });
    });
    return map;
  }, []);

  // Construir exactamente 3 regiones agrupadas por estado/zona desde `routes`
  const regionalSelectors = useMemo(() => {
    const altosSur = [];
    const altosNorteCienega = [];
    const gtoMichGroups = [];

    routes.forEach((r) => {
      const stateNorm = normalizeName(r.state || 'Jalisco');
      const zoneNorm = normalizeName(r.zone || '');
      const locs = parseLocalities(r.localities);
      if (locs.length === 0) return;

      if (stateNorm.includes('jalisco')) {
        if (zoneNorm.includes('norte') || zoneNorm.includes('cienega')) {
          altosNorteCienega.push(...locs);
        } else {
          altosSur.push(...locs);
        }
      } else {
        gtoMichGroups.push({
          groupLabel: `${r.zone || r.state} (${r.state})`,
          options: locs,
        });
      }
    });

    const dedupe = (arr) => [...new Set(arr)];

    return [
      {
        id: 'selector-altos-sur',
        title: 'Los Altos Sur',
        badge: 'Jalisco',
        placeholder: 'Selecciona municipio o comunidad (Altos Sur)...',
        groups: [{ groupLabel: null, options: dedupe(altosSur) }],
      },
      {
        id: 'selector-altos-norte-cienega',
        title: 'Los Altos Norte y La Ciénega',
        badge: 'Jalisco',
        placeholder: 'Selecciona municipio o comunidad (Altos Norte / Ciénega)...',
        groups: [{ groupLabel: null, options: dedupe(altosNorteCienega) }],
      },
      {
        id: 'selector-gto-mich',
        title: 'Guanajuato y Michoacán',
        badge: 'Interestatal',
        placeholder: 'Selecciona municipio (Guanajuato / Michoacán)...',
        groups:
          gtoMichGroups.length > 0
            ? gtoMichGroups
            : [
                {
                  groupLabel: 'Corredor Poniente de Guanajuato',
                  options: ['San Francisco del Rincón', 'Cuerámaro'],
                },
                {
                  groupLabel: 'Zona Norte de Michoacán',
                  options: ['La Piedad'],
                },
              ],
      },
    ];
  }, [routes]);

  // Nombre actualmente seleccionado en el mapa para sincronizar selectores y listas
  const activeLocationName = useMemo(() => {
    if (selectedTarget.pinId) {
      const pin = COMPILED_LOCALITY_PINS.find((p) => p.id === selectedTarget.pinId);
      if (pin) return pin.name;
    }
    const muni = COMPILED_MUNICIPALITIES.find((m) => m.id === selectedTarget.muniId);
    return muni ? muni.name : '';
  }, [selectedTarget]);

  const activeNameNorm = normalizeName(activeLocationName);

  const handleSelectPlace = (chosenValue, { autoFocusState = true } = {}) => {
    if (!chosenValue) return;
    const target = locationLookup.get(normalizeName(chosenValue));
    if (target) {
      setSelectedTarget({
        muniId: target.muniId,
        pinId: target.pinId,
        autoFocusState,
      });
    } else {
      onVerifyCoverage(chosenValue);
    }
  };

  const toggleAccordion = (id) => {
    setOpenAccordions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const quickCoverageWa = () => {
    if (isDraftMode) {
      onDraftAction?.('whatsapp');
      return;
    }
    const number = settings.whatsappNumber || '523481046705';
    const text =
      '¡Hola TostyArandas! Quiero solicitar cobertura de entrega en una nueva localidad / salón de fiestas o ranchería. ¿Me pueden apoyar?';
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
            Explora los municipios, delegaciones y rancherías donde entregamos en{' '}
            <strong>Jalisco</strong>, <strong>Guanajuato</strong> y <strong>Michoacán</strong>.
          </p>
        </div>

        {/* MÓVIL (<= 768px): 3 selectores clásicos de búsqueda ARRIBA del mapa */}
        <div className="coverage-mobile-selectors" aria-label="Buscador regional para móvil">
          <div className="regional-selectors-header">
            <h3>
              <MapPin
                size={18}
                color="var(--color-primary-orange)"
                style={{ display: 'inline', marginRight: '6px', verticalAlign: '-3px' }}
              />
              Buscar por Región y Estado
            </h3>
            <p>Selecciona tu municipio o comunidad para verlo al instante en el mapa.</p>
          </div>

          {regionalSelectors.map((selector) => {
            const allOptions = selector.groups.flatMap((g) => g.options);
            const matchedOption =
              allOptions.find((opt) => normalizeName(opt) === activeNameNorm) || '';

            return (
              <div
                key={`mobile-${selector.id}`}
                className={`regional-select-group ${matchedOption ? 'is-active' : ''}`}
              >
                <div className="regional-select-top">
                  <label htmlFor={selector.id} className="regional-select-label">
                    {selector.title}
                  </label>
                  <span className="regional-select-badge">
                    {selector.badge} · {allOptions.length}
                  </span>
                </div>

                <select
                  id={selector.id}
                  className="regional-select-input"
                  value={matchedOption}
                  onChange={(e) => handleSelectPlace(e.target.value, { autoFocusState: true })}
                >
                  <option value="">{selector.placeholder}</option>
                  {selector.groups.map((grp, idx) =>
                    grp.groupLabel ? (
                      <optgroup key={`${selector.id}-grp-${idx}`} label={grp.groupLabel}>
                        {grp.options.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </optgroup>
                    ) : (
                      grp.options.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))
                    )
                  )}
                </select>
              </div>
            );
          })}
        </div>

        <div className="coverage-layout">
          {/* Mapa interactivo 2.5D (visible en Web y Móvil) */}
          <div id="cobertura-mapa-25d">
            <CoverageMap25D
              coverageList={coverageList}
              selectedTarget={selectedTarget}
              onSelectTarget={(next) => setSelectedTarget({ ...next, autoFocusState: false })}
              onQuoteLocation={(loc) => onVerifyCoverage(loc)}
            />
          </div>

          {/* WEB (>= 769px): Solo 3 listas desplegables con ícono de flecha (sin selectores de búsqueda) */}
          <div
            className="coverage-desktop-lists"
            aria-label="Listas desplegables de cobertura por región"
          >
            <div className="regional-selectors-header">
              <h3>
                <MapPin
                  size={18}
                  color="var(--color-primary-orange)"
                  style={{ display: 'inline', marginRight: '6px', verticalAlign: '-3px' }}
                />
                Lugares con Cobertura
              </h3>
              <p>
                Haz clic en la flecha de cada región para ver todos los municipios y comunidades.
              </p>
            </div>

            {regionalSelectors.map((region) => {
              const allOptions = region.groups.flatMap((g) => g.options);
              const isOpen = Boolean(openAccordions[region.id]);
              const hasActiveChild = allOptions.some(
                (opt) => normalizeName(opt) === activeNameNorm
              );

              return (
                <div
                  key={`web-${region.id}`}
                  className={`web-region-dropdown ${isOpen ? 'is-open' : ''} ${
                    hasActiveChild ? 'has-active' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="web-region-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`panel-${region.id}`}
                    onClick={() => toggleAccordion(region.id)}
                  >
                    <div className="web-region-trigger-text">
                      <span className="web-region-title">{region.title}</span>
                      <span className="regional-select-badge">
                        {region.badge} · {allOptions.length}
                      </span>
                    </div>
                    <span
                      className={`web-region-arrow ${isOpen ? 'rotated' : ''}`}
                      aria-hidden="true"
                    >
                      <ChevronDown size={18} />
                    </span>
                  </button>

                  {isOpen && (
                    <div id={`panel-${region.id}`} className="web-region-panel">
                      {region.groups.map((grp, idx) => (
                        <div key={`${region.id}-list-grp-${idx}`} className="web-region-subgroup">
                          {grp.groupLabel && (
                            <div className="web-region-subgroup-title">{grp.groupLabel}</div>
                          )}
                          <ul className="web-region-places-list">
                            {grp.options.map((loc) => {
                              const isSelected = normalizeName(loc) === activeNameNorm;
                              return (
                                <li key={loc}>
                                  <button
                                    type="button"
                                    className={`web-region-place-btn ${isSelected ? 'active' : ''}`}
                                    onClick={() =>
                                      handleSelectPlace(loc, { autoFocusState: false })
                                    }
                                  >
                                    <MapPin size={13} />
                                    <span>{loc}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Opción para solicitar nueva zona de cobertura — AL FINAL de la sección en Web y Móvil */}
        <div className="coverage-request-banner">
          <img
            src="/images/logo-variants/mascot-outline-orange.png"
            alt=""
            aria-hidden="true"
            className="section-watermark coverage-banner-watermark"
            loading="lazy"
            decoding="async"
          />
          <div className="coverage-request-copy" style={{ position: 'relative', zIndex: 2 }}>
            <h3>¿Tu salón, municipio o ranchería no aparece en la lista?</h3>
            <p>
              Solicita cobertura en una nueva zona escribiéndonos por WhatsApp al{' '}
              <strong>{settings.phoneDisplay || '348 104 6705'}</strong>. Revisamos entregas
              especiales para eventos y pedidos de mayoreo en Jalisco, Guanajuato y Michoacán.
            </p>
          </div>
          <button type="button" className="btn btn-whatsapp" onClick={quickCoverageWa}>
            <MessageCircle size={17} />
            <span>Solicitar nueva zona por WhatsApp</span>
          </button>
        </div>
      </div>
    </section>
  );
}
