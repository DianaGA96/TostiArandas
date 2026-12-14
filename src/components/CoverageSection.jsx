import React, { useState, useMemo } from 'react';
import { MessageCircle, Truck, MapPin } from 'lucide-react';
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
  onVerifyCoverage,
}) {
  const [selectedTarget, setSelectedTarget] = useState({
    muniId: 'jal-tepatitlan-de-morelos',
    pinId: null,
    autoFocusState: false,
  });

  // Lookup acento-insensible para conectar los 3 selectores clásicos con las rebanadas/pines del mapa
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

  // Construir exactamente 3 selectores clásicos agrupados por estado/región desde `routes`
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

  // Nombre actualmente seleccionado en el mapa para sincronizar el valor del <select> correspondiente
  const activeLocationName = useMemo(() => {
    if (selectedTarget.pinId) {
      const pin = COMPILED_LOCALITY_PINS.find((p) => p.id === selectedTarget.pinId);
      if (pin) return pin.name;
    }
    const muni = COMPILED_MUNICIPALITIES.find((m) => m.id === selectedTarget.muniId);
    return muni ? muni.name : '';
  }, [selectedTarget]);

  const activeNameNorm = normalizeName(activeLocationName);

  const handleSelectorChange = (chosenValue) => {
    if (!chosenValue) return;
    const target = locationLookup.get(normalizeName(chosenValue));
    if (target) {
      setSelectedTarget({
        muniId: target.muniId,
        pinId: target.pinId,
        autoFocusState: true,
      });
    } else {
      onVerifyCoverage(chosenValue);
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
            Selecciona tu municipio o comunidad en cualquiera de las tres regiones para ubicarlo en
            el mapa 2.5D y cotizar tu pedido por WhatsApp.
          </p>
        </div>

        <div className="coverage-layout">
          {/* Mapa interactivo 2.5D optimizado */}
          <div id="cobertura-mapa-25d">
            <CoverageMap25D
              coverageList={coverageList}
              selectedTarget={selectedTarget}
              onSelectTarget={(next) => setSelectedTarget({ ...next, autoFocusState: false })}
              onQuoteLocation={(loc) => onVerifyCoverage(loc)}
            />
          </div>

          {/* 3 selectores clásicos por región / estado (reemplaza carrusel horizontal y tarjetas múltiples) */}
          <div className="regional-selectors-panel">
            <div className="regional-selectors-header">
              <h3>
                <MapPin
                  size={18}
                  color="var(--color-primary-orange)"
                  style={{ display: 'inline', marginRight: '6px', verticalAlign: '-3px' }}
                />
                Buscar por Región y Estado
              </h3>
              <p>
                Elige un municipio o comunidad para resaltarlo directamente en el mapa 2.5D.
              </p>
            </div>

            {regionalSelectors.map((selector) => {
              const allOptions = selector.groups.flatMap((g) => g.options);
              const matchedOption =
                allOptions.find((opt) => normalizeName(opt) === activeNameNorm) || '';

              return (
                <div
                  key={selector.id}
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
                    onChange={(e) => handleSelectorChange(e.target.value)}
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

            <div className="regional-whatsapp-box">
              <h4>¿Tu salón o ranchería no aparece en la lista?</h4>
              <p>
                Escríbenos por WhatsApp al{' '}
                <strong>{settings.phoneDisplay || '348 104 6705'}</strong> para confirmar envío a
                comunidades cercanas en Jalisco, Guanajuato o Michoacán.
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
