#!/usr/bin/env node
/**
 * Build-time GeoJSON -> 2.5D SVG compiler for TostyArandas Coverage Map.
 * Reads exact local SEPOMEX GeoJSON files from src/mapsData/:
 *   - 14-Jal.geojson (Jalisco)
 *   - 11-Gto.geojson (Guanajuato)
 *   - 16-Mich.geojson (Michoacán)
 *
 * Dissolves shared internal postal-code borders topologically into clean
 * state silhouettes and municipality polygons, applies Douglas-Peucker
 * simplification, projects coordinates into SVG space with deliberate
 * visual separation between the 3 state platforms, and writes
 * src/data/compiledStatesMap.js for instant frontend rendering.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const MAPS_DIR = path.join(ROOT, 'src', 'mapsData');
const OUT_FILE = path.join(ROOT, 'src', 'data', 'compiledStatesMap.js');

// Exact SEPOMEX postal code definitions verified against local GeoJSON centroids
const MUNICIPALITY_SPECS = [
  // ================= JALISCO (14) =================
  {
    id: 'jal-arandas',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Arandas',
    isHub: true,
    ranges: [
      [47180, 47189],
      [47196, 47198],
    ],
    localities: ['Base Central TostyArandas', 'Santiaguito de Velázquez', 'Santa María del Valle'],
    defaultNotes: 'Sede principal de producción y entregas diarias a domicilio y salones de fiestas.',
  },
  {
    id: 'jal-la-barca',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'La Barca',
    ranges: [[47910, 47929]],
    localities: [],
    defaultNotes: 'Ruta activa para eventos, tiendas y pedidos de mayoreo en la Ciénega.',
  },
  {
    id: 'jal-jamay',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Jamay',
    ranges: [[47900, 47909]],
    localities: [],
    defaultNotes: 'Entregas programadas para fiestas familiares, salones y mayoreo.',
  },
  {
    id: 'jal-ocotlan',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Ocotlán',
    ranges: [[47800, 47899]],
    localities: [],
    defaultNotes: 'Abasto directo para bodas, XV años y negocios de la región Ciénega.',
  },
  {
    id: 'jal-zapotlanejo',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Zapotlanejo',
    ranges: [[45430, 45469]],
    localities: [],
    defaultNotes: 'Entregas programadas de paquetes para eventos de 100 a 1,000+ personas.',
  },
  {
    id: 'jal-tototlan',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Tototlán',
    ranges: [[47730, 47749]],
    localities: [],
    defaultNotes: 'Ruta frecuente desde Arandas hacia salones, terrazas y rancherías.',
  },
  {
    id: 'jal-atotonilco-el-alto',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Atotonilco el Alto',
    ranges: [[47750, 47799]],
    localities: ['San Francisco de Asís'],
    defaultNotes: 'Cobertura en cabecera municipal y delegación San Francisco de Asís.',
  },
  {
    id: 'jal-san-ignacio-cerro-gordo',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'San Ignacio Cerro Gordo',
    ranges: [[47190, 47195]],
    localities: [],
    defaultNotes: 'Entrega rápida y constante desde nuestra base en Arandas.',
  },
  {
    id: 'jal-tepatitlan-de-morelos',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Tepatitlán de Morelos',
    ranges: [[47600, 47729]],
    localities: ['Capilla de Guadalupe', 'San José de Gracia', 'Pegueros'],
    defaultNotes: 'Ruta principal Los Altos: incluye Capilla de Guadalupe, San José de Gracia y Pegueros.',
  },
  {
    id: 'jal-canadas-de-obregon',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Cañadas de Obregón',
    ranges: [[47360, 47379]],
    localities: [],
    defaultNotes: 'Entregas bajo pedido para eventos familiares y celebraciones patronales.',
  },
  {
    id: 'jal-valle-de-guadalupe',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Valle de Guadalupe',
    ranges: [[47380, 47399]],
    localities: [],
    defaultNotes: 'Cobertura para eventos y mayoreo en corredor Tepatitlán–Jalostotitlán.',
  },
  {
    id: 'jal-jalostotitlan',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Jalostotitlán',
    ranges: [[47120, 47139]],
    localities: [],
    defaultNotes: 'Abasto para salones de fiestas, bodas, XV años y ferias regionales.',
  },
  {
    id: 'jal-san-miguel-el-alto',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'San Miguel el Alto',
    ranges: [[47140, 47159]],
    localities: [],
    defaultNotes: 'Ruta directa desde Arandas para eventos y tiendas de la región.',
  },
  {
    id: 'jal-san-julian',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'San Julián',
    ranges: [[47170, 47179]],
    localities: [],
    defaultNotes: 'Entregas rápidas a cabecera, salones y comunidades cercanas.',
  },
  {
    id: 'jal-san-juan-de-los-lagos',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'San Juan de los Lagos',
    ranges: [[47000, 47119]],
    localities: [],
    defaultNotes: 'Cobertura de mayoreo y paquetes grandes para eventos en Los Altos Norte.',
  },
  {
    id: 'jal-lagos-de-moreno',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Lagos de Moreno',
    ranges: [[47400, 47569]],
    localities: [],
    defaultNotes: 'Entregas programadas para salones, haciendas y eventos masivos.',
  },
  {
    id: 'jal-degollado',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Degollado',
    ranges: [[47980, 47999]],
    localities: [],
    defaultNotes: 'Ruta sur de Los Altos conectando con La Piedad y comunidades rurales.',
  },
  {
    id: 'jal-jesus-maria',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Jesús María',
    ranges: [[47950, 47979]],
    localities: [],
    defaultNotes: 'Entregas directas a cabecera municipal, salones y rancherías vecinas.',
  },
  {
    id: 'jal-ayotlan',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    name: 'Ayotlán',
    ranges: [[47930, 47949]],
    localities: ['Betania'],
    defaultNotes: 'Cobertura en Ayotlán cabecera, salones y localidad de Betania.',
  },

  // ================= GUANAJUATO (11) =================
  {
    id: 'gto-san-francisco-del-rincon',
    stateId: 'guanajuato',
    stateName: 'Guanajuato',
    name: 'San Francisco del Rincón',
    ranges: [
      [36300, 36399],
      [36440, 36469],
    ],
    localities: [],
    defaultNotes: 'Ruta interestatal Guanajuato para mayoreo y paquetes de eventos.',
  },
  {
    id: 'gto-cueramaro',
    stateId: 'guanajuato',
    stateName: 'Guanajuato',
    name: 'Cuerámaro',
    ranges: [[36960, 36969]],
    localities: [],
    defaultNotes: 'Entregas programadas de mayoreo y botana fresca para celebraciones.',
  },

  // ================= MICHOACÁN (16) =================
  {
    id: 'mich-la-piedad',
    stateId: 'michoacan',
    stateName: 'Michoacán',
    name: 'La Piedad',
    ranges: [[59300, 59429]],
    localities: [],
    defaultNotes: 'Cobertura directa en La Piedad de Cabadas, salones y eventos especiales.',
  },
];

// Exact geographic coordinates for sub-localities / rancherías pin markers
const SUB_LOCALITY_PINS = [
  {
    id: 'pin-capilla-de-guadalupe',
    name: 'Capilla de Guadalupe',
    parentMunicipalityId: 'jal-tepatitlan-de-morelos',
    parentMunicipalityName: 'Tepatitlán de Morelos',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    kind: 'Delegación',
    lat: 20.8226,
    lng: -102.5936,
  },
  {
    id: 'pin-san-jose-de-gracia',
    name: 'San José de Gracia',
    parentMunicipalityId: 'jal-tepatitlan-de-morelos',
    parentMunicipalityName: 'Tepatitlán de Morelos',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    kind: 'Delegación',
    lat: 20.6928,
    lng: -102.5736,
  },
  {
    id: 'pin-pegueros',
    name: 'Pegueros',
    parentMunicipalityId: 'jal-tepatitlan-de-morelos',
    parentMunicipalityName: 'Tepatitlán de Morelos',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    kind: 'Delegación',
    lat: 20.8406,
    lng: -102.5092,
  },
  {
    id: 'pin-san-francisco-de-asis',
    name: 'San Francisco de Asís',
    parentMunicipalityId: 'jal-atotonilco-el-alto',
    parentMunicipalityName: 'Atotonilco el Alto',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    kind: 'Delegación',
    lat: 20.6144,
    lng: -102.5489,
  },
  {
    id: 'pin-betania',
    name: 'Betania',
    parentMunicipalityId: 'jal-ayotlan',
    parentMunicipalityName: 'Ayotlán',
    stateId: 'jalisco',
    stateName: 'Jalisco',
    kind: 'Localidad',
    lat: 20.5514,
    lng: -102.3133,
  },
];

// Projection parameters: equirectangular corrected for 20.5°N latitude
const COS_LAT = Math.cos((20.5 * Math.PI) / 180);
const BASE_MIN_LNG = -105.75;
const BASE_MAX_LAT = 22.85;
const SCALE = 128; // px per projected degree

// Deliberate platform separation offsets (px) so the 3 states read as distinct 3D cake layers
const STATE_CONFIGS = [
  {
    id: 'jalisco',
    name: 'Jalisco',
    file: '14-Jal.geojson',
    offsetX: 28,
    offsetY: 32,
    labelAnchorOffset: { dx: -82, dy: 28 },
    simplifyEpsilon: 1.4,
    muniEpsilon: 0.55,
  },
  {
    id: 'guanajuato',
    name: 'Guanajuato',
    file: '11-Gto.geojson',
    offsetX: 118,
    offsetY: 14,
    labelAnchorOffset: { dx: 24, dy: -6 },
    simplifyEpsilon: 1.25,
    muniEpsilon: 0.5,
  },
  {
    id: 'michoacan',
    name: 'Michoacán',
    file: '16-Mich.geojson',
    offsetX: 118,
    offsetY: 146,
    labelAnchorOffset: { dx: 12, dy: 30 },
    simplifyEpsilon: 1.4,
    muniEpsilon: 0.5,
  },
];

function projectPoint(lng, lat, stateCfg) {
  const x = (lng - BASE_MIN_LNG) * COS_LAT * SCALE + stateCfg.offsetX;
  const y = (BASE_MAX_LAT - lat) * SCALE + stateCfg.offsetY;
  return [x, y];
}

function ringSignedArea(pts) {
  let area = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    area += pts[i][0] * pts[i + 1][1] - pts[i + 1][0] * pts[i][1];
  }
  return area / 2;
}

/**
 * Topologically dissolves adjacent GeoJSON polygons by cancelling opposing shared edges.
 * Returns array of closed rings in [lng, lat] coordinates sorted largest area first.
 */
function dissolveFeatures(features) {
  const directed = new Map();
  const coordLookup = new Map();

  for (const ft of features) {
    const geom = ft.geometry;
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    for (const poly of polys) {
      const ring = poly[0];
      if (!ring || ring.length < 4) continue;
      const area = ringSignedArea(ring);
      // Normalize outer ring to positive (CCW) orientation so shared edges run in opposite directions
      const pts = area < 0 ? [...ring].reverse() : ring;
      for (let i = 0; i < pts.length - 1; i++) {
        const aKey = `${pts[i][0].toFixed(5)},${pts[i][1].toFixed(5)}`;
        const bKey = `${pts[i + 1][0].toFixed(5)},${pts[i + 1][1].toFixed(5)}`;
        if (aKey === bKey) continue;
        if (!coordLookup.has(aKey)) coordLookup.set(aKey, pts[i]);
        if (!coordLookup.has(bKey)) coordLookup.set(bKey, pts[i + 1]);

        const rev = `${bKey}|${aKey}`;
        const fwd = `${aKey}|${bKey}`;
        if (directed.has(rev)) {
          const cnt = directed.get(rev) - 1;
          if (cnt <= 0) directed.delete(rev);
          else directed.set(rev, cnt);
        } else {
          directed.set(fwd, (directed.get(fwd) || 0) + 1);
        }
      }
    }
  }

  const adj = new Map();
  for (const [edgeKey, count] of directed.entries()) {
    const [a, b] = edgeKey.split('|');
    if (!adj.has(a)) adj.set(a, []);
    for (let i = 0; i < count; i++) adj.get(a).push(b);
  }

  const loops = [];
  for (const [start, nexts] of adj.entries()) {
    while (nexts.length > 0) {
      const keys = [start];
      let cur = nexts.pop();
      let guard = 0;
      while (cur && cur !== start && guard++ < 600000) {
        keys.push(cur);
        const arr = adj.get(cur);
        if (!arr || arr.length === 0) break;
        cur = arr.pop();
      }
      if (cur === start && keys.length >= 3) {
        const pts = keys.map((k) => coordLookup.get(k));
        pts.push(pts[0]);
        loops.push({ pts, area: Math.abs(ringSignedArea(pts)) });
      }
    }
  }

  loops.sort((a, b) => b.area - a.area);
  return loops;
}

// Perpendicular distance from point P to segment AB
function perpDist(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

// Iterative Douglas-Peucker simplification (safe for 50k+ vertex state rings)
function douglasPeucker(points, epsilon) {
  if (points.length <= 3) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];

  while (stack.length > 0) {
    const [start, end] = stack.pop();
    let maxDist = 0;
    let maxIdx = -1;
    for (let i = start + 1; i < end; i++) {
      const d = perpDist(points[i], points[start], points[end]);
      if (d > maxDist) {
        maxDist = d;
        maxIdx = i;
      }
    }
    if (maxDist > epsilon && maxIdx !== -1) {
      keep[maxIdx] = 1;
      stack.push([start, maxIdx], [maxIdx, end]);
    }
  }

  const out = [];
  for (let i = 0; i < points.length; i++) {
    if (keep[i]) out.push(points[i]);
  }
  return out;
}

function ringsToSvgPath(rings, stateCfg, epsilon, minProjectedArea = 18) {
  const parts = [];
  let totalVerts = 0;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  // Keep only positive-area outer rings (drop microscopic slivers/internal holes)
  const kept = rings.filter((r) => {
    const projected = r.pts.map(([lng, lat]) => projectPoint(lng, lat, stateCfg));
    const areaPx = Math.abs(ringSignedArea(projected));
    return areaPx >= minProjectedArea;
  });

  // Fallback to largest ring if everything was smaller than threshold
  const sourceRings = kept.length > 0 ? kept : rings.slice(0, 1);

  for (const r of sourceRings) {
    const projected = r.pts.map(([lng, lat]) => projectPoint(lng, lat, stateCfg));
    // Split closed ring at farthest vertex from start so DP simplifies both halves cleanly
    const half = Math.floor(projected.length / 2);
    const firstHalf = douglasPeucker(projected.slice(0, half + 1), epsilon);
    const secondHalf = douglasPeucker(projected.slice(half), epsilon);
    const simplified = [...firstHalf.slice(0, -1), ...secondHalf];
    if (simplified.length < 4) continue;

    const coords = simplified.slice(0, -1).map(([x, y]) => {
      const rx = Math.round(x * 10) / 10;
      const ry = Math.round(y * 10) / 10;
      if (rx < minX) minX = rx;
      if (ry < minY) minY = ry;
      if (rx > maxX) maxX = rx;
      if (ry > maxY) maxY = ry;
      return `${rx},${ry}`;
    });

    totalVerts += coords.length;
    parts.push(`M${coords[0]}L${coords.slice(1).join('L')}Z`);
  }

  return {
    path: parts.join(''),
    vertices: totalVerts,
    bbox: {
      minX: Math.round(minX * 10) / 10,
      minY: Math.round(minY * 10) / 10,
      maxX: Math.round(maxX * 10) / 10,
      maxY: Math.round(maxY * 10) / 10,
      cx: Math.round(((minX + maxX) / 2) * 10) / 10,
      cy: Math.round(((minY + maxY) / 2) * 10) / 10,
    },
  };
}

function matchesCode(code, ranges) {
  return ranges.some(([lo, hi]) => code >= lo && code <= hi);
}

// ============================================================================
// RUN COMPILATION
// ============================================================================
const compiledStates = [];
const compiledMunicipalities = [];
const stateCfgById = new Map();

let globalMinX = Infinity;
let globalMinY = Infinity;
let globalMaxX = -Infinity;
let globalMaxY = -Infinity;

for (const stateCfg of STATE_CONFIGS) {
  stateCfgById.set(stateCfg.id, stateCfg);
  const fullPath = path.join(MAPS_DIR, stateCfg.file);
  const geo = JSON.parse(fs.readFileSync(fullPath, 'utf8'));

  // 1. Dissolve entire state silhouette (keep main state body, drop tiny holes)
  const stateLoops = dissolveFeatures(geo.features);
  // Only keep outer silhouette (largest loop + any major landmass >= 2% of largest)
  const largestArea = stateLoops[0]?.area || 0;
  const outerStateLoops = stateLoops.filter((l) => l.area >= largestArea * 0.02);
  const stateSvg = ringsToSvgPath(outerStateLoops, stateCfg, stateCfg.simplifyEpsilon, 40);

  globalMinX = Math.min(globalMinX, stateSvg.bbox.minX);
  globalMinY = Math.min(globalMinY, stateSvg.bbox.minY);
  globalMaxX = Math.max(globalMaxX, stateSvg.bbox.maxX);
  globalMaxY = Math.max(globalMaxY, stateSvg.bbox.maxY);

  const labelX = Math.round((stateSvg.bbox.cx + stateCfg.labelAnchorOffset.dx) * 10) / 10;
  const labelY = Math.round((stateSvg.bbox.cy + stateCfg.labelAnchorOffset.dy) * 10) / 10;

  compiledStates.push({
    id: stateCfg.id,
    name: stateCfg.name,
    path: stateSvg.path,
    bbox: stateSvg.bbox,
    labelPos: { x: labelX, y: labelY },
  });

  console.log(
    `[STATE] ${stateCfg.name.padEnd(12)} vertices=${stateSvg.vertices} bbox=(${stateSvg.bbox.minX},${stateSvg.bbox.minY})->(${stateSvg.bbox.maxX},${stateSvg.bbox.maxY})`
  );

  // 2. Dissolve each covered municipality in this state
  const specs = MUNICIPALITY_SPECS.filter((m) => m.stateId === stateCfg.id);
  for (const spec of specs) {
    const matchedFeatures = geo.features.filter((ft) =>
      matchesCode(Number(ft.properties.d_codigo), spec.ranges)
    );
    const muniLoops = dissolveFeatures(matchedFeatures);
    const mainMuniArea = muniLoops[0]?.area || 0;
    const majorLoops = muniLoops.filter((l) => l.area >= mainMuniArea * 0.04);
    const muniSvg = ringsToSvgPath(majorLoops, stateCfg, stateCfg.muniEpsilon, 8);

    compiledMunicipalities.push({
      id: spec.id,
      stateId: spec.stateId,
      stateName: spec.stateName,
      name: spec.name,
      isHub: Boolean(spec.isHub),
      localities: spec.localities,
      defaultNotes: spec.defaultNotes,
      path: muniSvg.path,
      center: { x: muniSvg.bbox.cx, y: muniSvg.bbox.cy },
      bbox: muniSvg.bbox,
    });

    console.log(
      `  [MUNI] ${spec.name.padEnd(26)} postalPolys=${String(matchedFeatures.length).padStart(2)} verts=${String(muniSvg.vertices).padStart(3)} center=(${muniSvg.bbox.cx}, ${muniSvg.bbox.cy})`
    );
  }
}

// 3. Project sub-locality pins using the exact same state projection & offset
const compiledPins = SUB_LOCALITY_PINS.map((pin) => {
  const cfg = stateCfgById.get(pin.stateId);
  const [x, y] = projectPoint(pin.lng, pin.lat, cfg);
  return {
    ...pin,
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
  };
});

// Compute tight viewBox with generous margin for 3D extrusion & cake-slice hover lift
const padLeft = 28;
const padTop = 34;
const padRight = 28;
const padBottom = 46; // extra room for 3D cake extrusion + drop shadow
const viewBox = {
  x: Math.floor(globalMinX - padLeft),
  y: Math.floor(globalMinY - padTop),
  width: Math.ceil(globalMaxX - globalMinX + padLeft + padRight),
  height: Math.ceil(globalMaxY - globalMinY + padTop + padBottom),
};

const outputSource = `// =============================================================================
// ARCHIVO GENERADO AUTOMÁTICAMENTE por scripts/compileStatesMap.mjs
// Fuente: src/mapsData/14-Jal.geojson, 11-Gto.geojson y 16-Mich.geojson
// =============================================================================

export const MAP_VIEWBOX = ${JSON.stringify(viewBox, null, 2)};

export const COMPILED_STATES = ${JSON.stringify(compiledStates, null, 2)};

export const COMPILED_MUNICIPALITIES = ${JSON.stringify(compiledMunicipalities, null, 2)};

export const COMPILED_LOCALITY_PINS = ${JSON.stringify(compiledPins, null, 2)};
`;

fs.writeFileSync(OUT_FILE, outputSource, 'utf8');
const kb = (Buffer.byteLength(outputSource, 'utf8') / 1024).toFixed(1);
console.log(`\nWrote ${OUT_FILE} (${kb} KB). ViewBox:`, viewBox);
