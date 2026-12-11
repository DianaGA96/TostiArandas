import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { MapPin, MessageCircle, Sparkles } from 'lucide-react';
import {
  MAP_VIEWBOX,
  COMPILED_STATES,
  COMPILED_MUNICIPALITIES,
  COMPILED_LOCALITY_PINS,
} from '../data/compiledStatesMap';

// Capas de extrusión vertical 2.5D para dar grosor de "pastel" a cada estado
const STATE_EXTRUSION_LAYERS = [
  { dy: 15, fill: '#8D3609' },
  { dy: 13, fill: '#A2410E' },
  { dy: 11, fill: '#B64C12' },
  { dy: 9, fill: '#C85A17' },
  { dy: 7, fill: '#D4661F' },
  { dy: 5, fill: '#DF762A' },
  { dy: 3, fill: '#E88639' },
  { dy: 1.5, fill: '#F0974D' },
];

// Presets de encuadre animado del SVG viewBox por estado (misma proporción ~1.07:1)
const STATE_VIEWBOX_PRESETS = {
  todos: { ...MAP_VIEWBOX },
  jalisco: { x: 274, y: 112, width: 300, height: 282 },
  guanajuato: { x: 526, y: 162, width: 235, height: 220 },
  michoacan: { x: 454, y: 422, width: 225, height: 210 },
};

const STATE_TABS = [
  { id: 'todos', label: 'Todos' },
  { id: 'jalisco', label: 'Jalisco' },
  { id: 'guanajuato', label: 'Guanajuato' },
  { id: 'michoacan', label: 'Michoacán' },
];

function normalizeText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export default function CoverageMap25D({
  coverageList = [],
  selectedTarget = null,
  onSelectTarget,
  onQuoteLocation,
}) {
  const [activeStateFilter, setActiveStateFilter] = useState('todos');
  const [hoveredMuniId, setHoveredMuniId] = useState(null);
  const [hoveredPinId, setHoveredPinId] = useState(null);

  // Por defecto iniciamos con Tepatitlán de Morelos seleccionado para lucir el efecto 2.5D en móvil
  const [internalSelectedMuniId, setInternalSelectedMuniId] = useState(
    'jal-tepatitlan-de-morelos'
  );
  const [internalSelectedPinId, setInternalSelectedPinId] = useState(null);
  const [cursor, setCursor] = useState({ visible: false, x: 0, y: 0 });

  // Estado animado del viewBox
  const [animatedViewBox, setAnimatedViewBox] = useState(STATE_VIEWBOX_PRESETS.todos);
  const currentViewBoxRef = useRef(STATE_VIEWBOX_PRESETS.todos);
  const animFrameRef = useRef(null);

  // Refs de los chips del carrusel horizontal para auto-scroll sincronizado
  const chipRefs = useRef(new Map());

  const selectedMuniId = selectedTarget?.muniId ?? internalSelectedMuniId;
  const selectedPinId =
    selectedTarget !== null && selectedTarget !== undefined
      ? selectedTarget.pinId ?? null
      : internalSelectedPinId;

  // Combinar geometría pre-compilada con estado/localidades de Firestore o respaldo local
  const municipalities = useMemo(() => {
    const byId = new Map(coverageList.map((item) => [item.id, item]));
    return COMPILED_MUNICIPALITIES.map((geo) => {
      const data = byId.get(geo.id);
      return {
        ...geo,
        covered: data ? Boolean(data.covered) : true,
        localities: Array.isArray(data?.localities) ? data.localities : geo.localities,
      };
    });
  }, [coverageList]);

  const muniById = useMemo(
    () => new Map(municipalities.map((m) => [m.id, m])),
    [municipalities]
  );

  const pinById = useMemo(
    () => new Map(COMPILED_LOCALITY_PINS.map((p) => [p.id, p])),
    []
  );

  // Lista completa para el carrusel horizontal (municipios cubiertos + delegaciones/rancherías con pin)
  const allCarouselItems = useMemo(() => {
    const items = [];
    for (const m of municipalities) {
      if (!m.covered) continue;
      items.push({
        key: `muni:${m.id}`,
        type: 'muni',
        id: m.id,
        muniId: m.id,
        pinId: null,
        name: m.name,
        stateId: m.stateId,
        stateName: m.stateName,
        badge: m.stateName,
      });

      const childPins = COMPILED_LOCALITY_PINS.filter(
        (p) => p.parentMunicipalityId === m.id
      );
      for (const pin of childPins) {
        items.push({
          key: `pin:${pin.id}`,
          type: 'pin',
          id: pin.id,
          muniId: m.id,
          pinId: pin.id,
          name: pin.name,
          stateId: pin.stateId,
          stateName: pin.stateName,
          badge: pin.kind,
        });
      }
    }
    return items;
  }, [municipalities]);

  const visibleCarouselItems = useMemo(() => {
    if (activeStateFilter === 'todos') return allCarouselItems;
    return allCarouselItems.filter((item) => item.stateId === activeStateFilter);
  }, [allCarouselItems, activeStateFilter]);

  // Conteo de ubicaciones cubiertas por estado (municipios + sub-localidades pin)
  const stateCounts = useMemo(() => {
    const counts = { todos: 0, jalisco: 0, guanajuato: 0, michoacan: 0 };
    allCarouselItems.forEach((item) => {
      counts.todos += 1;
      if (counts[item.stateId] !== undefined) counts[item.stateId] += 1;
    });
    return counts;
  }, [allCarouselItems]);

  // Animar suavemente el SVG viewBox al cambiar el filtro de estado
  useEffect(() => {
    const target = STATE_VIEWBOX_PRESETS[activeStateFilter] || STATE_VIEWBOX_PRESETS.todos;
    const start = { ...currentViewBoxRef.current };
    const duration = 380;
    const startTime = performance.now();

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const ease = 1 - Math.pow(1 - t, 3);
      const next = {
        x: start.x + (target.x - start.x) * ease,
        y: start.y + (target.y - start.y) * ease,
        width: start.width + (target.width - start.width) * ease,
        height: start.height + (target.height - start.height) * ease,
      };
      currentViewBoxRef.current = next;
      setAnimatedViewBox(next);
      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [activeStateFilter]);

  // Sincronizar enfoque de estado si llega una selección externa desde las tarjetas de cobertura
  useEffect(() => {
    if (!selectedTarget?.muniId) return;
    const muni = muniById.get(selectedTarget.muniId);
    if (!muni) return;

    if (activeStateFilter !== 'todos' && activeStateFilter !== muni.stateId) {
      setActiveStateFilter(muni.stateId);
    }

    const chipKey = selectedTarget.pinId
      ? `pin:${selectedTarget.pinId}`
      : `muni:${selectedTarget.muniId}`;
    const chipEl = chipRefs.current.get(chipKey);
    if (chipEl) {
      chipEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [selectedTarget, muniById, activeStateFilter]);

  const scrollChipIntoView = useCallback((chipKey) => {
    window.requestAnimationFrame(() => {
      const chipEl = chipRefs.current.get(chipKey);
      if (chipEl) {
        chipEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });
  }, []);

  const commitSelection = useCallback(
    (muniId, pinId = null, { fromMap = false, autoFocusState = false } = {}) => {
      setInternalSelectedMuniId(muniId);
      setInternalSelectedPinId(pinId);
      onSelectTarget?.({ muniId, pinId });

      const muni = muniById.get(muniId);
      if (muni) {
        const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
        if (autoFocusState && (isMobile || activeStateFilter !== 'todos')) {
          setActiveStateFilter(muni.stateId);
        } else if (activeStateFilter !== 'todos' && activeStateFilter !== muni.stateId) {
          setActiveStateFilter(muni.stateId);
        }
      }

      if (fromMap) {
        scrollChipIntoView(pinId ? `pin:${pinId}` : `muni:${muniId}`);
      }
    },
    [muniById, activeStateFilter, onSelectTarget, scrollChipIntoView]
  );

  const handleStateTabClick = (stateId) => {
    setActiveStateFilter(stateId);
    if (stateId !== 'todos') {
      // Seleccionar un municipio destacado de ese estado para que el efecto cake-slice se vea al instante
      const currentMuni = muniById.get(selectedMuniId);
      if (!currentMuni || currentMuni.stateId !== stateId) {
        const defaultMuni =
          stateId === 'jalisco'
            ? muniById.get('jal-tepatitlan-de-morelos')
            : municipalities.find((m) => m.stateId === stateId && m.covered);
        if (defaultMuni) {
          commitSelection(defaultMuni.id, null, { fromMap: true, autoFocusState: false });
        }
      }
    }
  };

  // Qué rebanada está levantada (hover en escritorio o selección activa en toque/clic)
  const activeHoverPin = hoveredPinId ? pinById.get(hoveredPinId) : null;
  const liftedMuniId = activeHoverPin?.parentMunicipalityId || hoveredMuniId || selectedMuniId;
  const liftedMuni = liftedMuniId ? muniById.get(liftedMuniId) : null;

  // Tooltip flotante de escritorio (oculto en @media (hover: none), SIN días ni horarios)
  const tooltipData = useMemo(() => {
    if (!cursor.visible) return null;
    if (activeHoverPin) {
      return {
        stateLabel: `${activeHoverPin.kind} · ${activeHoverPin.stateName}`,
        title: activeHoverPin.name,
        subtitle: `Municipio de ${activeHoverPin.parentMunicipalityName}`,
        localities: [],
      };
    }
    if (hoveredMuniId) {
      const m = muniById.get(hoveredMuniId);
      if (!m) return null;
      return {
        stateLabel: `${m.stateName}${m.isHub ? ' · Base TostyArandas' : ''}`,
        title: m.name,
        subtitle: m.covered ? 'Municipio con cobertura' : 'Consultar disponibilidad',
        localities: m.localities || [],
      };
    }
    return null;
  }, [cursor.visible, activeHoverPin, hoveredMuniId, muniById]);

  // Tarjeta de detalle fija debajo del carrusel (SOLO nombre, estado, delegaciones/rancherías y WhatsApp)
  const detailInfo = useMemo(() => {
    if (selectedPinId) {
      const pin = pinById.get(selectedPinId);
      if (pin) {
        return {
          title: pin.name,
          stateBadge: `${pin.kind} · ${pin.stateName}`,
          parentMuniId: pin.parentMunicipalityId,
          parentMuniName: pin.parentMunicipalityName,
          localities: [],
          quoteLabel: `${pin.name}, ${pin.parentMunicipalityName}`,
        };
      }
    }
    const muni = muniById.get(selectedMuniId) || municipalities[0];
    if (!muni) return null;
    return {
      title: muni.name,
      stateBadge: `${muni.stateName}${muni.isHub ? ' · Base TostyArandas' : ''}`,
      parentMuniId: null,
      parentMuniName: null,
      localities: muni.localities || [],
      quoteLabel: `${muni.name}, ${muni.stateName}`,
    };
  }, [selectedPinId, selectedMuniId, pinById, muniById, municipalities]);

  const handleMouseMove = (e) => {
    const clampedX = Math.max(130, Math.min(window.innerWidth - 130, e.clientX));
    const clampedY = Math.max(110, e.clientY);
    setCursor({ visible: true, x: clampedX, y: clampedY });
  };

  const handleLeaveInteractive = () => {
    setHoveredMuniId(null);
    setHoveredPinId(null);
    setCursor((prev) => ({ ...prev, visible: false }));
  };

  const handleDetailLocalityChipClick = (localityName) => {
    const norm = normalizeText(localityName);
    const matchingPin = COMPILED_LOCALITY_PINS.find((p) => normalizeText(p.name) === norm);
    if (matchingPin) {
      commitSelection(matchingPin.parentMunicipalityId, matchingPin.id, {
        fromMap: true,
        autoFocusState: true,
      });
    }
  };

  // Escala visual de pines cuando se hace zoom para que mantengan proporción nítida
  const zoomScaleFactor = Math.min(1, animatedViewBox.width / MAP_VIEWBOX.width);
  const pinDotRadius = Math.max(2.6, 4.1 * zoomScaleFactor + 0.5);
  const pinHitRadius = 14; // Área táctil amplia solicitada (<circle r="14" fill="transparent" />)

  return (
    <div className="coverage-map-card">
      <div className="coverage-map-header">
        <div>
          <h3 className="coverage-map-title">
            Mapa Interactivo 2.5D — Jalisco, Guanajuato y Michoacán
          </h3>
          <p className="coverage-map-sub">
            Toca un estado para acercar o selecciona cualquier municipio y localidad del mapa.
          </p>
        </div>
      </div>

      {/* Barra segmentada de estados con conteo de ubicaciones */}
      <div
        className="map-state-segmented"
        role="tablist"
        aria-label="Filtrar y acercar mapa por estado"
      >
        {STATE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeStateFilter === tab.id}
            className={`map-state-seg-btn ${activeStateFilter === tab.id ? 'active' : ''}`}
            onClick={() => handleStateTabClick(tab.id)}
          >
            <span>{tab.label}</span>
            <span className="map-state-seg-count">{stateCounts[tab.id]}</span>
          </button>
        ))}
      </div>

      <div className="coverage-legend">
        <span className="coverage-legend-item">
          <span className="legend-swatch covered" />
          Municipio cubierto
        </span>
        <span className="coverage-legend-item">
          <span className="legend-swatch base" />
          Plataforma estatal
        </span>
        <span className="coverage-legend-item">
          <span className="legend-swatch pin" />
          Delegación / Ranchería
        </span>
      </div>

      {/* Escenario SVG 2.5D con viewBox animado y touch-action: manipulation */}
      <div className="cake-map-stage" onMouseLeave={handleLeaveInteractive}>
        <svg
          className="cake-map-svg"
          viewBox={`${animatedViewBox.x.toFixed(1)} ${animatedViewBox.y.toFixed(1)} ${animatedViewBox.width.toFixed(1)} ${animatedViewBox.height.toFixed(1)}`}
          role="img"
          aria-label="Mapa interactivo 2.5D de cobertura TostyArandas en Jalisco, Guanajuato y Michoacán"
        >
          <defs>
            <linearGradient id="stateCakeSurface" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE4BF" />
              <stop offset="55%" stopColor="var(--map-state-fill, #FFD8A8)" />
              <stop offset="100%" stopColor="var(--map-state-fill-deep, #FFCC8F)" />
            </linearGradient>

            <pattern id="cakeGrainPattern" width="14" height="14" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="0.95" fill="#C85A17" fillOpacity="0.11" />
              <circle cx="10" cy="7" r="0.7" fill="#FFFDF7" fillOpacity="0.45" />
              <circle cx="6" cy="12" r="0.8" fill="#B64C12" fillOpacity="0.08" />
              <circle cx="12.5" cy="2.5" r="0.6" fill="#E0782B" fillOpacity="0.1" />
            </pattern>

            <linearGradient id="coveredSliceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFA73B" />
              <stop offset="55%" stopColor="var(--map-covered-fill, #FF8C24)" />
              <stop offset="100%" stopColor="#F06D0D" />
            </linearGradient>

            <linearGradient id="coveredSliceHoverGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFC145" />
              <stop offset="50%" stopColor="#FF7A14" />
              <stop offset="100%" stopColor="#E84E0F" />
            </linearGradient>

            <linearGradient id="hubSliceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF9E1B" />
              <stop offset="100%" stopColor="#E84E0F" />
            </linearGradient>

            <filter id="platformAmbientShadow" x="-15%" y="-10%" width="130%" height="140%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="8" />
              <feOffset dx="0" dy="18" result="offsetblur" />
              <feFlood floodColor="#8D3609" floodOpacity="0.22" />
              <feComposite in2="offsetblur" operator="in" />
              <feMerge>
                <feMergeNode />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 1. PLATAFORMAS ESTATALES 2.5D */}
          {COMPILED_STATES.map((state) => (
            <g key={state.id} className="cake-state-platform">
              <path
                d={state.path}
                transform="translate(0, 17)"
                fill="rgba(141, 54, 9, 0.16)"
                filter="url(#platformAmbientShadow)"
              />

              {STATE_EXTRUSION_LAYERS.map((layer) => (
                <path
                  key={`${state.id}-ext-${layer.dy}`}
                  d={state.path}
                  transform={`translate(0, ${layer.dy})`}
                  fill={layer.fill}
                  stroke={layer.fill}
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              ))}

              <path
                d={state.path}
                fill="url(#stateCakeSurface)"
                stroke="var(--map-state-stroke, #DF893C)"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              <path
                d={state.path}
                fill="url(#cakeGrainPattern)"
                stroke="var(--map-state-rim, #FFF2DC)"
                strokeWidth="1"
                strokeLinejoin="round"
                style={{ pointerEvents: 'none' }}
              />

              {activeStateFilter === 'todos' && (
                <g
                  transform={`translate(${state.labelPos.x}, ${state.labelPos.y})`}
                  style={{ pointerEvents: 'none' }}
                >
                  <rect
                    x="-54"
                    y="-13"
                    width="108"
                    height="24"
                    rx="12"
                    className="cake-state-label-pill"
                  />
                  <text x="0" y="3.5" textAnchor="middle" className="cake-state-label-text">
                    {state.name}
                  </text>
                </g>
              )}
            </g>
          ))}

          {/* 2. REBANADAS EN REPOSO */}
          <g className="resting-municipalities-layer">
            {municipalities.map((muni) => {
              const isLifted = liftedMuni && liftedMuni.id === muni.id;
              if (isLifted) {
                return (
                  <path
                    key={`${muni.id}-cavity`}
                    d={muni.path}
                    fill="var(--map-slice-cavity, rgba(168, 66, 12, 0.38))"
                    stroke="#A2410E"
                    strokeWidth="1"
                    strokeDasharray="3 2"
                    style={{ pointerEvents: 'none' }}
                  />
                );
              }

              return (
                <g
                  key={muni.id}
                  className="cake-muni-slice"
                  role="button"
                  tabIndex={0}
                  aria-label={`${muni.name}, ${muni.stateName}`}
                  onMouseEnter={(e) => {
                    setHoveredPinId(null);
                    setHoveredMuniId(muni.id);
                    handleMouseMove(e);
                  }}
                  onMouseMove={handleMouseMove}
                  onMouseLeave={() => setHoveredMuniId(null)}
                  onClick={() => commitSelection(muni.id, null, { fromMap: true })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      commitSelection(muni.id, null, { fromMap: true });
                    }
                  }}
                >
                  {muni.covered && (
                    <path
                      d={muni.path}
                      transform="translate(0, 2.2)"
                      fill="#B64C12"
                      fillOpacity="0.65"
                      style={{ pointerEvents: 'none' }}
                    />
                  )}
                  <path
                    d={muni.path}
                    className={`cake-muni-path ${muni.isHub ? 'is-hub' : ''} ${
                      !muni.covered ? 'is-inactive' : ''
                    }`}
                  />
                </g>
              );
            })}
          </g>

          {/* 3. REBANADA LEVANTADA EN PRIMER PLANO */}
          {liftedMuni && (
            <g className="lifted-slice-overlay">
              <g
                className="cake-muni-slice is-lifted"
                role="button"
                tabIndex={0}
                aria-label={`${liftedMuni.name}, ${liftedMuni.stateName}`}
                onMouseEnter={(e) => {
                  setHoveredMuniId(liftedMuni.id);
                  handleMouseMove(e);
                }}
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setHoveredMuniId(null)}
                onClick={() => commitSelection(liftedMuni.id, null, { fromMap: true })}
              >
                <path
                  d={liftedMuni.path}
                  transform="translate(0, 5.5)"
                  fill="#9E3F0C"
                  stroke="#8D3609"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
                <path
                  d={liftedMuni.path}
                  transform="translate(0, 3)"
                  fill="#C85A17"
                  stroke="#B64C12"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
                <path
                  d={liftedMuni.path}
                  className={`cake-muni-path ${liftedMuni.isHub ? 'is-hub' : ''} ${
                    !liftedMuni.covered ? 'is-inactive' : ''
                  }`}
                />
                <path
                  d={liftedMuni.path}
                  fill="url(#cakeGrainPattern)"
                  style={{ pointerEvents: 'none' }}
                />
              </g>
            </g>
          )}

          {/* 4. MARCADORES DE SUB-LOCALIDADES / RANCHERÍAS + SEDE ARANDAS */}
          <g className="localities-pins-layer">
            {muniById.get('jal-arandas')?.covered && (
              <g
                className={`cake-locality-pin ${
                  liftedMuni?.id === 'jal-arandas' ? 'parent-lifted' : ''
                }`}
                style={{ pointerEvents: 'none' }}
              >
                <circle
                  cx={muniById.get('jal-arandas').center.x}
                  cy={muniById.get('jal-arandas').center.y}
                  r={Math.max(4, 5.6 * zoomScaleFactor + 0.6)}
                  fill="#1E1915"
                  stroke="#FFC700"
                  strokeWidth="2"
                />
                <circle
                  cx={muniById.get('jal-arandas').center.x}
                  cy={muniById.get('jal-arandas').center.y}
                  r={Math.max(1.6, 2.2 * zoomScaleFactor + 0.3)}
                  fill="#FFC700"
                />
              </g>
            )}

            {COMPILED_LOCALITY_PINS.map((pin) => {
              const parent = muniById.get(pin.parentMunicipalityId);
              const parentLifted = liftedMuni?.id === pin.parentMunicipalityId;
              const isPinActive = hoveredPinId === pin.id || selectedPinId === pin.id;

              return (
                <g
                  key={pin.id}
                  className={`cake-locality-pin ${parentLifted ? 'parent-lifted' : ''} ${
                    isPinActive ? 'is-hovered' : ''
                  }`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${pin.name} (${pin.parentMunicipalityName}, ${pin.stateName})`}
                  onMouseEnter={(e) => {
                    e.stopPropagation();
                    setHoveredPinId(pin.id);
                    setHoveredMuniId(pin.parentMunicipalityId);
                    handleMouseMove(e);
                  }}
                  onMouseMove={(e) => {
                    e.stopPropagation();
                    handleMouseMove(e);
                  }}
                  onMouseLeave={() => setHoveredPinId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    commitSelection(pin.parentMunicipalityId, pin.id, { fromMap: true });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      commitSelection(pin.parentMunicipalityId, pin.id, { fromMap: true });
                    }
                  }}
                >
                  {/* Área táctil amplia para móvil */}
                  <circle cx={pin.x} cy={pin.y} r={pinHitRadius} fill="transparent" />
                  <circle
                    cx={pin.x}
                    cy={pin.y}
                    r={isPinActive ? pinDotRadius + 1.1 : pinDotRadius}
                    fill={parent?.covered ? 'var(--map-pin-fill, #FFFDF7)' : '#FFE6C4'}
                    stroke="var(--map-pin-stroke, #B83600)"
                    strokeWidth={isPinActive ? 2.2 : 1.7}
                  />
                  <circle
                    cx={pin.x}
                    cy={pin.y}
                    r={isPinActive ? pinDotRadius * 0.44 : pinDotRadius * 0.36}
                    fill="#E84E0F"
                  />
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Carrusel horizontal sincronizado (scroll-snap) con todos los municipios y delegaciones */}
      <div className="locality-carousel-wrap">
        <p className="locality-carousel-label">
          Desliza y selecciona un municipio o localidad ({visibleCarouselItems.length})
        </p>
        <div
          className="locality-carousel"
          role="listbox"
          aria-label="Selector rápido de municipios y localidades cubiertas"
        >
          {visibleCarouselItems.map((item) => {
            const isSelected =
              item.type === 'pin'
                ? selectedPinId === item.pinId
                : !selectedPinId && selectedMuniId === item.muniId;

            return (
              <button
                key={item.key}
                ref={(el) => {
                  if (el) chipRefs.current.set(item.key, el);
                  else chipRefs.current.delete(item.key);
                }}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`locality-chip ${isSelected ? 'active' : ''}`}
                onClick={() =>
                  commitSelection(item.muniId, item.pinId, {
                    fromMap: false,
                    autoFocusState: true,
                  })
                }
              >
                <MapPin size={13} />
                <span>{item.name}</span>
                <span className="locality-chip-state">
                  {item.type === 'pin' ? '· Loc.' : `· ${item.stateName.slice(0, 3)}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tarjeta fija de detalle optimizada para móvil/toque (SIN días ni horarios) */}
      {detailInfo && (
        <div className="map-detail-card" aria-live="polite">
          <div style={{ flex: '1 1 240px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.75rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--color-accent-orange)',
                marginBottom: '0.2rem',
              }}
            >
              <Sparkles size={13} />
              <span>{detailInfo.stateBadge}</span>
            </div>
            <h4 className="map-detail-title">{detailInfo.title}</h4>

            {detailInfo.parentMuniName && (
              <div className="quick-chips" style={{ marginTop: '0.35rem' }}>
                <button
                  type="button"
                  className="quick-chip"
                  onClick={() =>
                    commitSelection(detailInfo.parentMuniId, null, { fromMap: true })
                  }
                >
                  <MapPin size={11} style={{ display: 'inline', marginRight: '4px' }} />
                  Municipio: {detailInfo.parentMuniName}
                </button>
              </div>
            )}

            {detailInfo.localities.length > 0 && (
              <div style={{ marginTop: '0.45rem' }}>
                <div
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 800,
                    color: 'var(--color-text-muted)',
                    marginBottom: '0.3rem',
                  }}
                >
                  Delegaciones y rancherías incluidas:
                </div>
                <div className="quick-chips">
                  {detailInfo.localities.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      className="quick-chip"
                      onClick={() => handleDetailLocalityChipClick(loc)}
                    >
                      <MapPin size={11} style={{ display: 'inline', marginRight: '3px' }} />
                      {loc}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn btn-whatsapp btn-sm map-detail-cta"
            onClick={() => onQuoteLocation?.(detailInfo.quoteLabel)}
          >
            <MessageCircle size={15} />
            <span>Cotizar envío a {detailInfo.title} por WhatsApp</span>
          </button>
        </div>
      )}

      {/* Tooltip flotante solo para escritorio con mouse (oculto en @media (hover: none)) */}
      {tooltipData && (
        <div
          className="map-cursor-tooltip"
          style={{ left: `${cursor.x}px`, top: `${cursor.y}px` }}
          role="tooltip"
        >
          <div className="map-tooltip-state">{tooltipData.stateLabel}</div>
          <div className="map-tooltip-name">{tooltipData.title}</div>
          <div className="map-tooltip-sub">{tooltipData.subtitle}</div>
          {tooltipData.localities.length > 0 && (
            <div className="map-tooltip-localities">
              {tooltipData.localities.map((loc) => (
                <span key={loc} className="map-tooltip-chip">
                  {loc}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
