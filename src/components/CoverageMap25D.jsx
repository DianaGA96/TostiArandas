import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { MapPin, MessageCircle, Sparkles } from 'lucide-react';
import {
  MAP_VIEWBOX,
  COMPILED_STATES,
  COMPILED_MUNICIPALITIES,
  COMPILED_LOCALITY_PINS,
} from '../data/compiledStatesMap';

// 3 capas limpias de extrusión vertical 2.5D (en lugar de 8 + feGaussianBlur) para fluidez 60fps en iPhone
const STATE_EXTRUSION_LAYERS = [
  { dy: 12, fill: '#963A0B' },
  { dy: 7, fill: '#C85A17' },
  { dy: 3, fill: '#E37E31' },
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

function formatViewBox(vb) {
  return `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.width.toFixed(1)} ${vb.height.toFixed(1)}`;
}

// Capa estática memoizada de las 3 plataformas estatales 2.5D (nunca se re-renderiza al tocar municipios)
const StatePlatformsLayer = React.memo(function StatePlatformsLayer({ showLabels }) {
  return (
    <>
      {COMPILED_STATES.map((state) => (
        <g key={state.id} className="cake-state-platform">
          {/* Sombra ambiental vectorial sin feGaussianBlur (ultra rápida en iOS Safari) */}
          <path
            d={state.path}
            transform="translate(0, 18)"
            fill="rgba(141, 54, 9, 0.15)"
          />

          {/* Extrusión 2.5D en 3 niveles cálidos caramelo/terracota */}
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

          {/* Superficie superior cálida naranja claro */}
          <path
            d={state.path}
            fill="url(#stateCakeSurface)"
            stroke="var(--map-state-stroke, #DF893C)"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Textura táctil ligera */}
          <path
            d={state.path}
            fill="url(#cakeGrainPattern)"
            stroke="var(--map-state-rim, #FFF2DC)"
            strokeWidth="1"
            strokeLinejoin="round"
            style={{ pointerEvents: 'none' }}
          />

          {showLabels && (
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
    </>
  );
});

export default function CoverageMap25D({
  coverageList = [],
  selectedTarget = null,
  onSelectTarget,
  onQuoteLocation,
}) {
  const [activeStateFilter, setActiveStateFilter] = useState('todos');
  const [hoveredMuniId, setHoveredMuniId] = useState(null);
  const [hoveredPinId, setHoveredPinId] = useState(null);
  const [internalSelectedMuniId, setInternalSelectedMuniId] = useState(
    'jal-tepatitlan-de-morelos'
  );
  const [internalSelectedPinId, setInternalSelectedPinId] = useState(null);
  const [cursor, setCursor] = useState({ visible: false, x: 0, y: 0 });

  // Animación de viewBox vía DOM ref (0 re-renders de React durante la transición para 60fps en iPhone)
  const svgRef = useRef(null);
  const currentViewBoxRef = useRef({ ...STATE_VIEWBOX_PRESETS.todos });
  const animFrameRef = useRef(null);

  const selectedMuniId = selectedTarget?.muniId ?? internalSelectedMuniId;
  const selectedPinId =
    selectedTarget !== null && selectedTarget !== undefined
      ? selectedTarget.pinId ?? null
      : internalSelectedPinId;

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

  // Conteo de ubicaciones cubiertas por estado (municipios + sub-localidades pin)
  const stateCounts = useMemo(() => {
    const counts = { todos: 0, jalisco: 0, guanajuato: 0, michoacan: 0 };
    municipalities.forEach((m) => {
      if (!m.covered) return;
      counts.todos += 1;
      if (counts[m.stateId] !== undefined) counts[m.stateId] += 1;
    });
    COMPILED_LOCALITY_PINS.forEach((pin) => {
      const parent = muniById.get(pin.parentMunicipalityId);
      if (!parent?.covered) return;
      counts.todos += 1;
      if (counts[pin.stateId] !== undefined) counts[pin.stateId] += 1;
    });
    return counts;
  }, [municipalities, muniById]);

  // Animar SVG viewBox directamente en el nodo DOM sin provocar re-renders en React
  useEffect(() => {
    const target = STATE_VIEWBOX_PRESETS[activeStateFilter] || STATE_VIEWBOX_PRESETS.todos;
    const start = { ...currentViewBoxRef.current };
    const duration = 320;
    const startTime = performance.now();

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const next = {
        x: start.x + (target.x - start.x) * ease,
        y: start.y + (target.y - start.y) * ease,
        width: start.width + (target.width - start.width) * ease,
        height: start.height + (target.height - start.height) * ease,
      };
      currentViewBoxRef.current = next;
      if (svgRef.current) {
        svgRef.current.setAttribute('viewBox', formatViewBox(next));
      }
      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [activeStateFilter]);

  // Si el usuario elige desde alguno de los 3 selectores clásicos, enfocar el estado si aplica
  useEffect(() => {
    if (!selectedTarget?.muniId) return;
    const muni = muniById.get(selectedTarget.muniId);
    if (!muni) return;

    if (selectedTarget.autoFocusState) {
      setActiveStateFilter(muni.stateId);
    } else if (activeStateFilter !== 'todos' && activeStateFilter !== muni.stateId) {
      setActiveStateFilter(muni.stateId);
    }
  }, [selectedTarget, muniById, activeStateFilter]);

  const commitSelection = useCallback(
    (muniId, pinId = null, { autoFocusState = false } = {}) => {
      setInternalSelectedMuniId(muniId);
      setInternalSelectedPinId(pinId);
      onSelectTarget?.({ muniId, pinId, autoFocusState });

      const muni = muniById.get(muniId);
      if (muni && (autoFocusState || (activeStateFilter !== 'todos' && activeStateFilter !== muni.stateId))) {
        setActiveStateFilter(muni.stateId);
      }
    },
    [muniById, activeStateFilter, onSelectTarget]
  );

  const handleStateTabClick = (stateId) => {
    setActiveStateFilter(stateId);
    if (stateId !== 'todos') {
      const currentMuni = muniById.get(selectedMuniId);
      if (!currentMuni || currentMuni.stateId !== stateId) {
        const defaultMuni =
          stateId === 'jalisco'
            ? muniById.get('jal-tepatitlan-de-morelos')
            : municipalities.find((m) => m.stateId === stateId && m.covered);
        if (defaultMuni) {
          commitSelection(defaultMuni.id, null);
        }
      }
    }
  };

  const activeHoverPin = hoveredPinId ? pinById.get(hoveredPinId) : null;
  const liftedMuniId = activeHoverPin?.parentMunicipalityId || hoveredMuniId || selectedMuniId;
  const liftedMuni = liftedMuniId ? muniById.get(liftedMuniId) : null;

  // Tooltip flotante solo para escritorio con mouse (oculto en @media (hover: none))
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

  // Tarjeta fija de detalle debajo del mapa (SIN días ni horarios)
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
        autoFocusState: true,
      });
    }
  };

  const isZoomed = activeStateFilter !== 'todos';
  const pinDotRadius = isZoomed ? 3.1 : 4.2;

  return (
    <div className="coverage-map-card">
      <div className="coverage-map-header">
        <div>
          <h3 className="coverage-map-title">
            Mapa de cobertura — Jalisco, Guanajuato y Michoacán
          </h3>
          <p className="coverage-map-sub">
            Toca un estado para acercar o selecciona un municipio y comunidad en el mapa o en los
            selectores regionales.
          </p>
        </div>
      </div>

      {/* Barra segmentada de estados con conteo */}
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

      {/* Escenario SVG 2.5D optimizado (sin feGaussianBlur, viewBox por ref, touch-action: manipulation) */}
      <div className="cake-map-stage" onMouseLeave={handleLeaveInteractive}>
        <svg
          ref={svgRef}
          className="cake-map-svg"
          viewBox={formatViewBox(STATE_VIEWBOX_PRESETS.todos)}
          role="img"
          aria-label="Mapa interactivo 2.5D de cobertura TostyArandas en Jalisco, Guanajuato y Michoacán"
        >
          <defs>
            <linearGradient id="stateCakeSurface" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE4BF" />
              <stop offset="55%" stopColor="var(--map-state-fill, #FFD8A8)" />
              <stop offset="100%" stopColor="var(--map-state-fill-deep, #FFCC8F)" />
            </linearGradient>

            <pattern id="cakeGrainPattern" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="0.9" fill="#C85A17" fillOpacity="0.11" />
              <circle cx="11" cy="8" r="0.7" fill="#FFFDF7" fillOpacity="0.42" />
              <circle cx="7" cy="13" r="0.8" fill="#B64C12" fillOpacity="0.08" />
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
          </defs>

          {/* 1. PLATAFORMAS ESTATALES MEMOIZADAS */}
          <StatePlatformsLayer showLabels={activeStateFilter === 'todos'} />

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
                  onClick={() => commitSelection(muni.id, null)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      commitSelection(muni.id, null);
                    }
                  }}
                >
                  {muni.covered && (
                    <path
                      d={muni.path}
                      transform="translate(0, 2)"
                      fill="#B64C12"
                      fillOpacity="0.6"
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

          {/* 3. REBANADA LEVANTADA EN PRIMER PLANO (CON SOMBRA VECTORIAL RÁPIDA EN iOS) */}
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
                onClick={() => commitSelection(liftedMuni.id, null)}
              >
                {/* Sombra vectorial ligera debajo de la rebanada (evita repaint lento de CSS filter en iOS) */}
                <path
                  d={liftedMuni.path}
                  transform="translate(0, 11)"
                  fill="rgba(148, 55, 5, 0.25)"
                  style={{ pointerEvents: 'none' }}
                />
                {/* Pared lateral 3D */}
                <path
                  d={liftedMuni.path}
                  transform="translate(0, 4.5)"
                  fill="#A2410E"
                  stroke="#8D3609"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
                <path
                  d={liftedMuni.path}
                  className={`cake-muni-path ${liftedMuni.isHub ? 'is-hub' : ''} ${
                    !liftedMuni.covered ? 'is-inactive' : ''
                  }`}
                />
              </g>
            </g>
          )}

          {/* 4. MARCADORES DE SUB-LOCALIDADES / RANCHERÍAS + PIN MASCOTA BASE ARANDAS */}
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
                  r={isZoomed ? 11.5 : 15}
                  fill="#1E1915"
                  stroke="#FFC700"
                  strokeWidth="2.4"
                />
                <image
                  href="/images/logo-variants/mascot-nav.png"
                  x={muniById.get('jal-arandas').center.x - (isZoomed ? 9.5 : 12.5)}
                  y={muniById.get('jal-arandas').center.y - (isZoomed ? 8.2 : 10.8)}
                  width={isZoomed ? 19 : 25}
                  height={isZoomed ? 16.2 : 21.3}
                  preserveAspectRatio="xMidYMid meet"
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
                    commitSelection(pin.parentMunicipalityId, pin.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      commitSelection(pin.parentMunicipalityId, pin.id);
                    }
                  }}
                >
                  <circle cx={pin.x} cy={pin.y} r="14" fill="transparent" />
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

      {/* Tarjeta fija de detalle optimizada para móvil/toque (SIN días ni horarios) */}
      {detailInfo && (
        <div className="map-detail-card" aria-live="polite" style={{ marginBottom: 0 }}>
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
                  onClick={() => commitSelection(detailInfo.parentMuniId, null)}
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
