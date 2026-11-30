import axios from 'axios';
import { EvolutionStage, SpectralClass, StarRecord } from '../types';
import {
  classifySpectralClassFromTeff,
  deriveStellarParameters,
  estimateTeffFromBV,
  getActiveLinesForTemperature,
  parallaxToDistance,
} from '../physics';
import { CONSTANTS } from '../physics/constants';

export const ASTRONOMY_ENDPOINTS = {
  SIMBAD_TAP: 'https://simbad.cds.unistra.fr/simbad/sim-tap/sync',
  CDS_SESAME: 'https://cds.unistra.fr/cgi-bin/nph-sesame/-oI/A',
  NASA_EXOPLANET_TAP: 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync',
  VERCEL_PROXY: '/api/astro-proxy',
} as const;

const SPANISH_TO_ASTRO_ALIASES: Record<string, string> = {
  sol: 'Sun',
  sirio: 'Sirius',
  'sirio a': 'Sirius A',
  'sirio b': 'Sirius B',
  arturo: 'Arcturus',
  'alfa centauri': 'Alpha Centauri',
  'alfa centauri a': 'Alpha Centauri A',
  'alfa centauri b': 'Alpha Centauri B',
  'próxima centauri': 'Proxima Centauri',
  'proxima': 'Proxima Centauri',
  'estrella de barnard': "Barnard's Star",
  aldebarán: 'Aldebaran',
  espiga: 'Spica',
  régulo: 'Regulus',
  pólux: 'Pollux',
  cástor: 'Castor',
  proción: 'Procyon',
  'gliese 581': 'GJ 581',
  'gliese 667c': 'GJ 667 C',
  '51 pegaso': '51 Peg',
  '51 pegasi': '51 Peg',
};

export function normalizeAstroQuery(input: string): string {
  const trimmed = input.trim().replace(/\s+/g, ' ');
  const key = trimmed.toLowerCase();
  return SPANISH_TO_ASTRO_ALIASES[key] ?? trimmed;
}

function isBrowserProduction(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  );
}

function sanitizeADQL(input: string): string {
  return input.replace(/'/g, "''").trim();
}

function formatRA(raDeg: number): string {
  const totalHours = (((raDeg % 360) + 360) % 360) / 15;
  const h = Math.floor(totalHours);
  const mFloat = (totalHours - h) * 60;
  const m = Math.floor(mFloat);
  const s = (mFloat - m) * 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${s.toFixed(1).padStart(4, '0')}s`;
}

function formatDec(decDeg: number): string {
  const sign = decDeg < 0 ? '-' : '+';
  const abs = Math.abs(decDeg);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = (mFloat - m) * 60;
  return `${sign}${String(d).padStart(2, '0')}° ${String(m).padStart(2, '0')}′ ${s.toFixed(0).padStart(2, '0')}″`;
}

function parseSpectralClass(spType?: string, teffK?: number): SpectralClass {
  if (spType) {
    const clean = spType.trim().toUpperCase();
    if (clean.startsWith('D')) return 'D';
    const match = clean.match(/^[OBAFGKM]/);
    if (match) return match[0] as SpectralClass;
  }
  return classifySpectralClassFromTeff(teffK ?? 5772);
}

function parseEvolutionStage(spType?: string): EvolutionStage {
  if (!spType) return 'main-sequence';
  const s = spType.toUpperCase();
  if (s.startsWith('D')) return 'white-dwarf';
  if (s.includes('IA') || s.includes('IB') || /\bI\b/.test(s) || /I[AB]?$/.test(s)) return 'supergiant';
  if (s.includes('II') && !s.includes('III')) return 'bright-giant';
  if (s.includes('III')) return 'giant';
  if (s.includes('IV') && !s.includes('V')) return 'subgiant';
  return 'main-sequence';
}

function estimateTeffFromSpectralType(spType?: string): number {
  const map: Record<string, number> = {
    O: 35000,
    B: 16000,
    A: 8800,
    F: 6600,
    G: 5650,
    K: 4550,
    M: 3350,
    D: 12000,
  };
  const cls = parseSpectralClass(spType);
  return map[cls] ?? 5772;
}

/**
 * Queries CDS Sesame (SIMBAD / CfA / VizieR Name Resolver) over HTTPS (CORS-enabled `*`).
 * Fast, reliable fallback whenever SIMBAD TAP is under maintenance or unreachable.
 */
export async function querySimbadSesame(starName: string): Promise<StarRecord | null> {
  const normalized = normalizeAstroQuery(starName);
  const candidates = [normalized];
  if (/\s+[AB]$/i.test(normalized)) {
    candidates.push(normalized.replace(/\s+[AB]$/i, ''));
  }

  for (const candidate of candidates) {
    try {
      const url = `${ASTRONOMY_ENDPOINTS.CDS_SESAME}?${encodeURIComponent(candidate)}`;
      const response = await axios.get<string>(url, {
        timeout: 10000,
        responseType: 'text',
      });
      const text = typeof response.data === 'string' ? response.data : '';
      if (!text || text.includes('#! Nothing found')) continue;

      const jMatch = text.match(/^%J\s+([-+]?\d+(?:\.\d+)?)\s+([-+]?\d+(?:\.\d+)?)/m);
      if (!jMatch) continue;

      const ra = parseFloat(jMatch[1]);
      const dec = parseFloat(jMatch[2]);
      const mainIdMatch = text.match(/^%I\.0\s+(.+)$/m);
      const spMatch = text.match(/^%S\s+([^\s]+)/m);
      const plxMatch = text.match(/^%X\s+([-+]?\d+(?:\.\d+)?)(?:\s+\[([-+]?\d+(?:\.\d+)?)\])?/m);
      const rvMatch = text.match(/^%V\s+[vz]\s+([-+]?\d+(?:\.\d+)?)(?:[^\n]*\[([-+]?\d+(?:\.\d+)?)\])?/m);
      const magVMatch = text.match(/^%M\.V\s+([-+]?\d+(?:\.\d+)?)/m);
      const magBMatch = text.match(/^%M\.B\s+([-+]?\d+(?:\.\d+)?)/m);

      const mainId = mainIdMatch ? mainIdMatch[1].trim() : candidate;
      const spType = spMatch ? spMatch[1].trim() : undefined;
      const plxVal = plxMatch ? parseFloat(plxMatch[1]) : undefined;
      const plxErr = plxMatch && plxMatch[2] ? parseFloat(plxMatch[2]) : undefined;
      const rvVal = rvMatch ? parseFloat(rvMatch[1]) : undefined;
      const rvErr = rvMatch && rvMatch[2] ? parseFloat(rvMatch[2]) : undefined;
      const magV = magVMatch ? parseFloat(magVMatch[1]) : undefined;
      const magB = magBMatch ? parseFloat(magBMatch[1]) : undefined;

      const colorBV =
        magB !== undefined && magV !== undefined && Number.isFinite(magB) && Number.isFinite(magV)
          ? Number((magB - magV).toFixed(3))
          : undefined;

      const teffK =
        colorBV !== undefined
          ? Math.round(estimateTeffFromBV(colorBV))
          : estimateTeffFromSpectralType(spType);

      let distanceLy = 0;
      let distanceErrLy: number | undefined;
      if (plxVal !== undefined && plxVal > 0) {
        const d = parallaxToDistance(plxVal, plxErr);
        distanceLy = Number(d.distanceLy.value.toFixed(2));
        distanceErrLy = d.distanceLy.uncertainty ? Number(d.distanceLy.uncertainty.toFixed(2)) : undefined;
      }

      const activeSpecies = Array.from(
        new Set(getActiveLinesForTemperature(teffK, 380, 720).map((l) => l.symbol))
      );

      const record: StarRecord = {
        id: `simbad-${String(mainId).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        name: candidate,
        bayerName: mainId.replace(/^\*\s*/, '').trim(),
        constellation: 'Consulta SIMBAD / CDS',
        spectralType: spType || classifySpectralClassFromTeff(teffK),
        spectralClass: parseSpectralClass(spType, teffK),
        evolutionStage: parseEvolutionStage(spType),
        teffK,
        magnitudeV: magV !== undefined && Number.isFinite(magV) ? Number(magV.toFixed(2)) : 0,
        colorBV,
        parallaxMas: plxVal !== undefined ? Number(plxVal.toFixed(3)) : undefined,
        parallaxErrMas: plxErr !== undefined ? Number(plxErr.toFixed(3)) : undefined,
        distanceLy,
        distanceErrLy,
        radialVelocityKmS: rvVal !== undefined ? Number(rvVal.toFixed(2)) : undefined,
        radialVelocityErrKmS: rvErr !== undefined ? Number(rvErr.toFixed(2)) : undefined,
        coordinates: {
          rightAscension: Number.isFinite(ra) ? formatRA(ra) : '—',
          declination: Number.isFinite(dec) ? formatDec(dec) : '—',
          raDeg: Number.isFinite(ra) ? ra : undefined,
          decDeg: Number.isFinite(dec) ? dec : undefined,
        },
        elements: activeSpecies.length > 0 ? activeSpecies : ['H', 'He'],
        description: `Objeto resuelto en tiempo real desde SIMBAD / CDS Sesame (Strasbourg). Identificador principal: ${mainId}.`,
        source: 'SIMBAD / CDS Sesame (Strasbourg)',
        dataOrigin: 'simbad-tap',
        references: ['Wenger et al. (2000), A&AS 143, 9 (SIMBAD / CDS Sesame)'],
      };

      const derived = deriveStellarParameters(record);
      if (derived.luminositySolar) {
        record.luminositySolar = Number(derived.luminositySolar.value.toPrecision(4));
        record.luminosityErrSolar = derived.luminositySolar.uncertainty
          ? Number(derived.luminositySolar.uncertainty.toPrecision(3))
          : undefined;
      }
      if (derived.radiusSolar) {
        record.radiusSolar = Number(derived.radiusSolar.value.toPrecision(3));
        record.radiusErrSolar = derived.radiusSolar.uncertainty
          ? Number(derived.radiusSolar.uncertainty.toPrecision(2))
          : undefined;
      }

      return record;
    } catch {
      // Try next candidate
    }
  }

  return null;
}

/**
 * Queries SIMBAD TAP (via Vercel proxy in production to avoid CORS) and falls back to CDS Sesame.
 */
export async function querySimbadTAP(starName: string): Promise<StarRecord | null> {
  const normalized = normalizeAstroQuery(starName);
  const safeName = sanitizeADQL(normalized);
  const adql = `
    SELECT TOP 1
      b.main_id, b.ra, b.dec, b.sp_type, b.plx_value, b.plx_err,
      b.rvz_radvel, b.rvz_err, f.V, f.B
    FROM basic AS b
    JOIN ident AS i ON i.oidref = b.oid
    LEFT JOIN allfluxes AS f ON f.oidref = b.oid
    WHERE UPPER(i.id) = UPPER('${safeName}')
       OR UPPER(i.id) = UPPER('NAME ${safeName}')
  `.trim();

  try {
    let response;
    if (isBrowserProduction()) {
      const proxyParams = new URLSearchParams({ source: 'simbad', query: adql });
      response = await axios.get(`${ASTRONOMY_ENDPOINTS.VERCEL_PROXY}?${proxyParams.toString()}`, {
        timeout: 9000,
      });
    } else {
      const params = new URLSearchParams({
        request: 'doQuery',
        lang: 'adql',
        format: 'json',
        query: adql,
      });
      response = await axios.get(`${ASTRONOMY_ENDPOINTS.SIMBAD_TAP}?${params.toString()}`, {
        timeout: 9000,
      });
    }

    const rows: any[][] = response.data?.data;
    if (Array.isArray(rows) && rows.length > 0) {
      const [mainId, ra, dec, spType, plxVal, plxErr, rvVal, rvErr, magV, magB] = rows[0];
      const colorBV =
        typeof magB === 'number' && typeof magV === 'number' ? Number((magB - magV).toFixed(3)) : undefined;

      const teffK =
        colorBV !== undefined
          ? Math.round(estimateTeffFromBV(colorBV))
          : estimateTeffFromSpectralType(spType);

      let distanceLy = 0;
      let distanceErrLy: number | undefined;
      if (typeof plxVal === 'number' && plxVal > 0) {
        const d = parallaxToDistance(plxVal, typeof plxErr === 'number' ? plxErr : undefined);
        distanceLy = Number(d.distanceLy.value.toFixed(2));
        distanceErrLy = d.distanceLy.uncertainty ? Number(d.distanceLy.uncertainty.toFixed(2)) : undefined;
      }

      const activeSpecies = Array.from(
        new Set(getActiveLinesForTemperature(teffK, 380, 720).map((l) => l.symbol))
      );

      const record: StarRecord = {
        id: `simbad-${String(mainId).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        name: String(mainId).replace(/^\*\s*/, '').trim(),
        constellation: 'Consulta SIMBAD',
        spectralType: spType ? String(spType).trim() : `${classifySpectralClassFromTeff(teffK)}`,
        spectralClass: parseSpectralClass(spType, teffK),
        evolutionStage: parseEvolutionStage(spType),
        teffK,
        magnitudeV: typeof magV === 'number' ? Number(magV.toFixed(2)) : 0,
        colorBV,
        parallaxMas: typeof plxVal === 'number' ? Number(plxVal.toFixed(3)) : undefined,
        parallaxErrMas: typeof plxErr === 'number' ? Number(plxErr.toFixed(3)) : undefined,
        distanceLy,
        distanceErrLy,
        radialVelocityKmS: typeof rvVal === 'number' ? Number(rvVal.toFixed(2)) : undefined,
        radialVelocityErrKmS: typeof rvErr === 'number' ? Number(rvErr.toFixed(2)) : undefined,
        coordinates: {
          rightAscension: typeof ra === 'number' ? formatRA(ra) : '—',
          declination: typeof dec === 'number' ? formatDec(dec) : '—',
          raDeg: typeof ra === 'number' ? ra : undefined,
          decDeg: typeof dec === 'number' ? dec : undefined,
        },
        elements: activeSpecies.length > 0 ? activeSpecies : ['H', 'He'],
        description: `Objeto recuperado en tiempo real desde SIMBAD (CDS Strasbourg). ID principal: ${mainId}.`,
        source: 'SIMBAD TAP (CDS Strasbourg)',
        dataOrigin: 'simbad-tap',
        references: ['Wenger et al. (2000), A&AS 143, 9 (SIMBAD)'],
      };

      const derived = deriveStellarParameters(record);
      if (derived.luminositySolar) {
        record.luminositySolar = Number(derived.luminositySolar.value.toPrecision(4));
        record.luminosityErrSolar = derived.luminositySolar.uncertainty
          ? Number(derived.luminositySolar.uncertainty.toPrecision(3))
          : undefined;
      }
      if (derived.radiusSolar) {
        record.radiusSolar = Number(derived.radiusSolar.value.toPrecision(3));
        record.radiusErrSolar = derived.radiusSolar.uncertainty
          ? Number(derived.radiusSolar.uncertainty.toPrecision(2))
          : undefined;
      }

      return record;
    }
  } catch {
    // Fall through to CDS Sesame
  }

  return querySimbadSesame(normalized);
}

/**
 * Queries the NASA Exoplanet Archive TAP service (Caltech/IPAC) for exoplanet host stars
 * (table `pscomppars`). Uses `/api/astro-proxy` in browser production to avoid CORS blocks.
 */
export async function queryNasaExoplanetArchive(starName: string): Promise<StarRecord | null> {
  const normalized = normalizeAstroQuery(starName);
  const safeName = sanitizeADQL(normalized);
  const compactName = sanitizeADQL(normalized.replace(/\s+/g, ''));

  const adql = `
    SELECT TOP 1
      hostname, st_spectype, st_teff, st_tefferr1, st_rad, st_raderr1,
      st_mass, st_masserr1, st_met, st_meterr1, st_logg, st_loggerr1,
      st_lum, sy_dist, sy_disterr1, sy_vmag, ra, dec, sy_pnum
    FROM pscomppars
    WHERE UPPER(hostname) = UPPER('${safeName}')
       OR UPPER(hostname) LIKE UPPER('${safeName}%')
       OR UPPER(REPLACE(hostname, ' ', '')) = UPPER('${compactName}')
  `.trim();

  let response;
  if (isBrowserProduction()) {
    const proxyParams = new URLSearchParams({ source: 'nasa', query: adql });
    response = await axios.get(`${ASTRONOMY_ENDPOINTS.VERCEL_PROXY}?${proxyParams.toString()}`, {
      timeout: 12000,
    });
  } else {
    const params = new URLSearchParams({
      query: adql,
      format: 'json',
    });
    response = await axios.get(`${ASTRONOMY_ENDPOINTS.NASA_EXOPLANET_TAP}?${params.toString()}`, {
      timeout: 12000,
    });
  }

  const rows: any[] = response.data;
  if (!Array.isArray(rows) || rows.length === 0) return null;

  const row = rows[0];
  const teffK = typeof row.st_teff === 'number' ? Math.round(row.st_teff) : 5772;
  const distPc = typeof row.sy_dist === 'number' ? row.sy_dist : undefined;
  const distanceLy = distPc ? Number((distPc * CONSTANTS.pcToLy).toFixed(2)) : 0;
  const distanceErrLy =
    typeof row.sy_disterr1 === 'number'
      ? Number((Math.abs(row.sy_disterr1) * CONSTANTS.pcToLy).toFixed(2))
      : undefined;

  const luminositySolar =
    typeof row.st_lum === 'number' ? Number(Math.pow(10, row.st_lum).toPrecision(4)) : undefined;

  const activeSpecies = Array.from(
    new Set(getActiveLinesForTemperature(teffK, 380, 720).map((l) => l.symbol))
  );

  return {
    id: `nasa-${String(row.hostname).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name: String(row.hostname),
    constellation: 'NASA Exoplanet Archive',
    spectralType: row.st_spectype ? String(row.st_spectype).trim() : classifySpectralClassFromTeff(teffK),
    spectralClass: parseSpectralClass(row.st_spectype, teffK),
    evolutionStage: parseEvolutionStage(row.st_spectype),
    teffK,
    teffErrK: typeof row.st_tefferr1 === 'number' ? Math.round(Math.abs(row.st_tefferr1)) : undefined,
    magnitudeV: typeof row.sy_vmag === 'number' ? Number(row.sy_vmag.toFixed(2)) : 0,
    distanceLy,
    distanceErrLy,
    massSolar: typeof row.st_mass === 'number' ? Number(row.st_mass.toFixed(3)) : undefined,
    massErrSolar:
      typeof row.st_masserr1 === 'number' ? Number(Math.abs(row.st_masserr1).toFixed(3)) : undefined,
    radiusSolar: typeof row.st_rad === 'number' ? Number(row.st_rad.toFixed(3)) : undefined,
    radiusErrSolar:
      typeof row.st_raderr1 === 'number' ? Number(Math.abs(row.st_raderr1).toFixed(3)) : undefined,
    luminositySolar,
    logG: typeof row.st_logg === 'number' ? Number(row.st_logg.toFixed(2)) : undefined,
    logGErr:
      typeof row.st_loggerr1 === 'number' ? Number(Math.abs(row.st_loggerr1).toFixed(2)) : undefined,
    metallicityFeH: typeof row.st_met === 'number' ? Number(row.st_met.toFixed(2)) : undefined,
    metallicityErr:
      typeof row.st_meterr1 === 'number' ? Number(Math.abs(row.st_meterr1).toFixed(2)) : undefined,
    coordinates: {
      rightAscension: typeof row.ra === 'number' ? formatRA(row.ra) : '—',
      declination: typeof row.dec === 'number' ? formatDec(row.dec) : '—',
      raDeg: typeof row.ra === 'number' ? row.ra : undefined,
      decDeg: typeof row.dec === 'number' ? row.dec : undefined,
    },
    elements: activeSpecies.length > 0 ? activeSpecies : ['H', 'He'],
    exoplanetCount: typeof row.sy_pnum === 'number' ? row.sy_pnum : undefined,
    description: `Estrella anfitriona confirmada en NASA Exoplanet Archive (${row.sy_pnum ?? '?'} exoplaneta(s) conocido(s)).`,
    source: 'NASA Exoplanet Archive TAP (Caltech/IPAC)',
    dataOrigin: 'nasa-exoplanet-archive',
    references: ['NASA Exoplanet Archive (Akeson et al. 2013, PASP 125, 989)'],
  };
}

/**
 * Queries NASA Exoplanet Archive TAP and SIMBAD/Sesame in parallel, merging complementary
 * astrophysical measurements when both return a match.
 */
export async function searchLiveAstroAPIs(starName: string): Promise<StarRecord | null> {
  const normalized = normalizeAstroQuery(starName);

  const [nasaRes, simbadRes] = await Promise.allSettled([
    queryNasaExoplanetArchive(normalized),
    querySimbadTAP(normalized),
  ]);

  const nasaStar = nasaRes.status === 'fulfilled' ? nasaRes.value : null;
  const simbadStar = simbadRes.status === 'fulfilled' ? simbadRes.value : null;

  if (nasaStar && simbadStar) {
    return {
      ...simbadStar,
      ...nasaStar,
      parallaxMas: simbadStar.parallaxMas,
      parallaxErrMas: simbadStar.parallaxErrMas,
      radialVelocityKmS: simbadStar.radialVelocityKmS,
      radialVelocityErrKmS: simbadStar.radialVelocityErrKmS,
      colorBV: simbadStar.colorBV,
      source: 'NASA Exoplanet Archive + SIMBAD',
      references: [...nasaStar.references, ...simbadStar.references],
    };
  }

  return nasaStar ?? simbadStar;
}
