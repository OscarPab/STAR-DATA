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
  NASA_EXOPLANET_TAP: 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync',
} as const;

function sanitizeADQL(input: string): string {
  return input.replace(/'/g, "''").trim();
}

function formatRA(raDeg: number): string {
  const totalHours = ((raDeg % 360) + 360) % 360 / 15;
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
 * Queries the SIMBAD TAP service (CDS, Strasbourg) using ADQL over HTTPS (CORS-enabled).
 * Returns live astrometry (RA, Dec, parallax), photometry (B, V), spectral type, and radial velocity.
 */
export async function querySimbadTAP(starName: string): Promise<StarRecord | null> {
  const safeName = sanitizeADQL(starName);
  const adql = `
    SELECT TOP 1
      b.main_id, b.ra, b.dec, b.sp_type, b.plx_value, b.plx_err,
      b.rvz_radvel, b.rvz_err, f.V, f.B
    FROM basic AS b
    JOIN ident AS i ON i.oidref = b.oid
    LEFT JOIN allfluxes AS f ON f.oidref = b.oid
    WHERE i.id = '${safeName}'
  `.trim();

  const params = new URLSearchParams({
    request: 'doQuery',
    lang: 'adql',
    format: 'json',
    query: adql,
  });

  const response = await axios.get(`${ASTRONOMY_ENDPOINTS.SIMBAD_TAP}?${params.toString()}`, {
    timeout: 12000,
  });

  const rows: any[][] = response.data?.data;
  if (!Array.isArray(rows) || rows.length === 0) return null;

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

  // Enrich derived L and R when parallax and V magnitude are available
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

/**
 * Queries the NASA Exoplanet Archive TAP service (Caltech/IPAC) for exoplanet host stars
 * (table `pscomppars`). Provides peer-reviewed stellar Teff, radius, mass, [Fe/H], log g,
 * distance, and planet count directly from NASA.
 */
export async function queryNasaExoplanetArchive(starName: string): Promise<StarRecord | null> {
  const safeName = sanitizeADQL(starName);
  const adql = `
    SELECT TOP 1
      hostname, st_spectype, st_teff, st_tefferr1, st_rad, st_raderr1,
      st_mass, st_masserr1, st_met, st_meterr1, st_logg, st_loggerr1,
      st_lum, sy_dist, sy_disterr1, sy_vmag, ra, dec, sy_pnum
    FROM pscomppars
    WHERE UPPER(hostname) = UPPER('${safeName}')
       OR UPPER(hostname) LIKE UPPER('${safeName}%')
  `.trim();

  const params = new URLSearchParams({
    query: adql,
    format: 'json',
  });

  const response = await axios.get(`${ASTRONOMY_ENDPOINTS.NASA_EXOPLANET_TAP}?${params.toString()}`, {
    timeout: 12000,
  });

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

  // NASA pscomppars reports st_lum as log10(L / L_sun)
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
 * Queries both NASA Exoplanet Archive TAP and SIMBAD TAP in parallel, merging complementary
 * astrophysical measurements when both return a match.
 */
export async function searchLiveAstroAPIs(starName: string): Promise<StarRecord | null> {
  const [nasaRes, simbadRes] = await Promise.allSettled([
    queryNasaExoplanetArchive(starName),
    querySimbadTAP(starName),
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
      source: 'NASA Exoplanet Archive + SIMBAD TAP',
      references: [...nasaStar.references, ...simbadStar.references],
    };
  }

  return nasaStar ?? simbadStar;
}
