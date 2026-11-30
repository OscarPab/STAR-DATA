import { AtomicLine, LineMeasurement, Spectrum } from '../types';
import { CONSTANTS } from './constants';
import { getActiveLinesForTemperature, lineThermalWeight } from './atomicLines';
import { planckRadianceNm } from './blackbody';

export interface SynthesisOptions {
  minWavelengthNm?: number;
  maxWavelengthNm?: number;
  points?: number;
  /** Spectral resolving power R = lambda / delta_lambda */
  resolutionR?: number;
  /** Radial velocity in km/s (positive = redshift) */
  radialVelocityKmS?: number;
  /** Metallicity [Fe/H] in dex */
  metallicityFeH?: number;
  /** Optional deterministic Gaussian noise level (1 / SNR, e.g. 0.01 for SNR=100) */
  noiseLevel?: number;
  /** Seed for deterministic noise */
  seed?: number;
  name?: string;
}

/** Deterministic PRNG (Mulberry32) for reproducible synthetic noise */
function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Pseudo-Voigt line absorption profile (linear combination of Gaussian and Lorentzian).
 * Normalized so profile(0) = 1.
 */
export function pseudoVoigt(deltaLambda: number, fwhm: number, eta = 0.25): number {
  const halfWidth = fwhm / 2;
  if (halfWidth <= 0) return 0;
  const x = deltaLambda / halfWidth;
  const gaussian = Math.exp(-Math.LN2 * x * x);
  const lorentzian = 1 / (1 + x * x);
  return (1 - eta) * gaussian + eta * lorentzian;
}

/**
 * Generates a physically consistent synthetic stellar optical spectrum:
 *   F(lambda) = B_lambda(lambda, T_eff) * exp(-tau(lambda))
 * normalized to peak continuum flux = 1.0.
 */
export function synthesizeStellarSpectrum(
  teffK: number,
  options: SynthesisOptions = {}
): Spectrum {
  const minNm = options.minWavelengthNm ?? 380;
  const maxNm = options.maxWavelengthNm ?? 720;
  const points = options.points ?? 1200;
  const resolutionR = options.resolutionR ?? 1800;
  const rvKmS = options.radialVelocityKmS ?? 0;
  const feh = options.metallicityFeH ?? 0;
  const noiseLevel = options.noiseLevel ?? 0;

  const step = (maxNm - minNm) / (points - 1);
  const wavelengthsNm = new Array<number>(points);
  const continuum = new Array<number>(points);
  let maxContinuum = 0;

  for (let i = 0; i < points; i++) {
    const w = minNm + i * step;
    wavelengthsNm[i] = w;
    const b = planckRadianceNm(w, teffK);
    continuum[i] = b;
    if (b > maxContinuum) maxContinuum = b;
  }

  const activeLines = getActiveLinesForTemperature(teffK, minNm - 5, maxNm + 5);
  const dopplerFactor = 1 + rvKmS / CONSTANTS.cKmS;
  const metalFactor = Math.pow(10, 0.35 * Math.max(-2.5, Math.min(0.6, feh)));

  const rand = noiseLevel > 0 ? mulberry32(options.seed ?? 42) : null;
  const fluxes = new Array<number>(points);
  const fluxErrors = noiseLevel > 0 ? new Array<number>(points) : undefined;

  for (let i = 0; i < points; i++) {
    const w = wavelengthsNm[i];
    let opticalDepth = 0;

    for (const line of activeLines) {
      const shiftedCenter = line.wavelengthNm * dopplerFactor;
      const delta = w - shiftedCenter;
      const isMolecular = line.symbol === 'TiO' || line.ion === 'CH';
      const isBalmer = line.symbol === 'H';
      // Instrumental + thermal/pressure broadening FWHM
      const fwhm = isMolecular
        ? 4.2
        : isBalmer
        ? Math.max(w / resolutionR, 1.45)
        : Math.max(w / resolutionR, 0.45);

      if (Math.abs(delta) > fwhm * 8) continue;

      const thermal = lineThermalWeight(line, teffK);
      const abundanceScale = isBalmer || line.symbol === 'He' ? 1.0 : metalFactor;
      const tau0 = 1.15 * line.relativeStrength * thermal * abundanceScale;
      const eta = isBalmer ? 0.45 : isMolecular ? 0.35 : 0.2;
      opticalDepth += tau0 * pseudoVoigt(delta, fwhm, eta);
    }

    let flux = (continuum[i] / (maxContinuum || 1)) * Math.exp(-opticalDepth);

    if (rand && noiseLevel > 0) {
      // Box-Muller Gaussian noise
      const u1 = Math.max(1e-12, rand());
      const u2 = rand();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      flux = Math.max(0, flux + z * noiseLevel);
      fluxErrors![i] = noiseLevel;
    }

    fluxes[i] = flux;
  }

  return {
    name: options.name ?? `Sintético (Teff=${Math.round(teffK)} K)`,
    wavelengthsNm,
    fluxes,
    fluxErrors,
    resolutionR,
    source: 'StarSpectra Planck + Voigt Synthetic Model',
    metadata: {
      teffK,
      radialVelocityKmS: rvKmS,
      metallicityFeH: feh,
      resolutionR,
    },
  };
}

/**
 * Estimates a smooth pseudo-continuum using windowed upper-percentile envelope interpolation.
 */
export function normalizeContinuum(
  wavelengthsNm: number[],
  fluxes: number[],
  numBins = 16
): { continuum: number[]; normalizedFluxes: number[] } {
  const n = wavelengthsNm.length;
  if (n < 5) {
    return { continuum: [...fluxes], normalizedFluxes: fluxes.map(() => 1) };
  }

  const binSize = Math.max(3, Math.floor(n / numBins));
  const anchorW: number[] = [];
  const anchorF: number[] = [];

  for (let start = 0; start < n; start += binSize) {
    const end = Math.min(n, start + binSize);
    const slice = fluxes.slice(start, end).sort((a, b) => a - b);
    const p88 = slice[Math.min(slice.length - 1, Math.floor(slice.length * 0.88))];
    const midIdx = Math.floor((start + end - 1) / 2);
    anchorW.push(wavelengthsNm[midIdx]);
    anchorF.push(p88);
  }

  // Linear interpolation of continuum anchors across all wavelengths
  const continuum = new Array<number>(n);
  const normalizedFluxes = new Array<number>(n);

  for (let i = 0; i < n; i++) {
    const w = wavelengthsNm[i];
    let cVal = anchorF[0];
    if (w <= anchorW[0]) {
      cVal = anchorF[0];
    } else if (w >= anchorW[anchorW.length - 1]) {
      cVal = anchorF[anchorF.length - 1];
    } else {
      let j = 0;
      while (j < anchorW.length - 2 && anchorW[j + 1] < w) j++;
      const t = (w - anchorW[j]) / (anchorW[j + 1] - anchorW[j] || 1);
      cVal = anchorF[j] * (1 - t) + anchorF[j + 1] * t;
    }
    continuum[i] = Math.max(cVal, 1e-12);
    normalizedFluxes[i] = fluxes[i] / continuum[i];
  }

  return { continuum, normalizedFluxes };
}

/**
 * Computes radial velocity from rest and observed wavelengths using the relativistic Doppler formula:
 *   v_r / c = ((1 + z)^2 - 1) / ((1 + z)^2 + 1), where z = (lambda_obs - lambda_0) / lambda_0
 */
export function dopplerRadialVelocityKmS(observedNm: number, restNm: number): number {
  if (restNm <= 0 || observedNm <= 0) {
    throw new RangeError('Wavelengths must be strictly positive.');
  }
  const onePlusZ = observedNm / restNm;
  const sq = onePlusZ * onePlusZ;
  return CONSTANTS.cKmS * ((sq - 1) / (sq + 1));
}

/**
 * Measures an absorption line in a spectrum:
 * - Parabolic sub-pixel minimum for observed centroid wavelength
 * - Relativistic Doppler radial velocity and uncertainty
 * - Equivalent width EW = integral(1 - F/F_c) d_lambda via trapezoidal rule
 * - FWHM and local SNR
 */
export function measureSpectralLine(
  wavelengthsNm: number[],
  fluxes: number[],
  line: AtomicLine,
  searchWindowNm = 3.5,
  centroidWindowNm = 0.8
): LineMeasurement | null {
  const indices: number[] = [];
  for (let i = 0; i < wavelengthsNm.length; i++) {
    if (Math.abs(wavelengthsNm[i] - line.wavelengthNm) <= searchWindowNm) {
      indices.push(i);
    }
  }
  if (indices.length < 5) return null;

  // Estimate local continuum from the outer 25% wings of the window
  const wingCount = Math.max(2, Math.floor(indices.length * 0.22));
  const wingFluxes: number[] = [];
  for (let k = 0; k < wingCount; k++) {
    wingFluxes.push(fluxes[indices[k]]);
    wingFluxes.push(fluxes[indices[indices.length - 1 - k]]);
  }
  wingFluxes.sort((a, b) => a - b);
  const continuum = wingFluxes[Math.floor(wingFluxes.length * 0.75)];
  if (continuum <= 0) return null;

  // Local noise estimate from wing scatter
  const wingMean = wingFluxes.reduce((a, b) => a + b, 0) / wingFluxes.length;
  const wingVar =
    wingFluxes.reduce((a, b) => a + (b - wingMean) ** 2, 0) / Math.max(1, wingFluxes.length - 1);
  const sigmaFlux = Math.sqrt(wingVar);
  const snr = sigmaFlux > 0 ? Math.min(500, continuum / sigmaFlux) : 200;

  // Find the absorption minimum only within a narrow centroid window around the rest
  // wavelength (default ±1.2 nm ≈ ±550 km/s at Hα). This prevents neighbouring deep lines
  // (e.g. Ca II H/K, Na I D1/D2, Mg I b1/b2) from biasing the measured radial velocity.
  const centroidHalfWidth = Math.min(centroidWindowNm, searchWindowNm);
  let minIdx = -1;
  let minFlux = Infinity;
  for (const idx of indices) {
    if (Math.abs(wavelengthsNm[idx] - line.wavelengthNm) > centroidHalfWidth) continue;
    if (fluxes[idx] < minFlux) {
      minFlux = fluxes[idx];
      minIdx = idx;
    }
  }
  if (minIdx < 0) return null;

  const depth = Math.max(0, 1 - minFlux / continuum);
  if (depth < 0.03) return null;

  // Sub-pixel parabolic interpolation around the minimum
  let observedWavelengthNm = wavelengthsNm[minIdx];
  if (minIdx > 0 && minIdx < wavelengthsNm.length - 1) {
    const y1 = fluxes[minIdx - 1];
    const y2 = fluxes[minIdx];
    const y3 = fluxes[minIdx + 1];
    const denom = y1 - 2 * y2 + y3;
    if (Math.abs(denom) > 1e-12) {
      const offset = 0.5 * ((y1 - y3) / denom);
      const localStep = 0.5 * (wavelengthsNm[minIdx + 1] - wavelengthsNm[minIdx - 1]);
      observedWavelengthNm = wavelengthsNm[minIdx] + Math.max(-0.5, Math.min(0.5, offset)) * localStep;
    }
  }

  // Estimate FWHM from half-depth crossings
  const halfLevel = continuum * (1 - 0.5 * depth);
  let leftW = wavelengthsNm[indices[0]];
  for (let idx = minIdx; idx > indices[0]; idx--) {
    if (fluxes[idx] >= halfLevel) {
      leftW = wavelengthsNm[idx];
      break;
    }
  }
  let rightW = wavelengthsNm[indices[indices.length - 1]];
  for (let idx = minIdx; idx < indices[indices.length - 1]; idx++) {
    if (fluxes[idx] >= halfLevel) {
      rightW = wavelengthsNm[idx];
      break;
    }
  }
  const fwhmNm = Math.max(
    wavelengthsNm[minIdx + 1] ? wavelengthsNm[minIdx + 1] - wavelengthsNm[minIdx] : 0.1,
    rightW - leftW
  );

  // Equivalent Width via trapezoidal integration, restricted to ±3 FWHM around the observed
  // centre so that blended neighbours inside the wider search window are excluded.
  const integrationHalfWidth = Math.min(searchWindowNm, Math.max(0.6, 3 * fwhmNm));
  let ew = 0;
  for (let k = 0; k < indices.length - 1; k++) {
    const i1 = indices[k];
    const i2 = indices[k + 1];
    if (
      Math.abs(wavelengthsNm[i1] - observedWavelengthNm) > integrationHalfWidth ||
      Math.abs(wavelengthsNm[i2] - observedWavelengthNm) > integrationHalfWidth
    ) {
      continue;
    }
    const d1 = Math.max(0, 1 - fluxes[i1] / continuum);
    const d2 = Math.max(0, 1 - fluxes[i2] / continuum);
    ew += 0.5 * (d1 + d2) * (wavelengthsNm[i2] - wavelengthsNm[i1]);
  }

  // Cayrel (1988) approximate EW uncertainty: sigma_EW ~ 1.5 * sqrt(FWHM * delta_lambda) / SNR
  const avgStep =
    (wavelengthsNm[indices[indices.length - 1]] - wavelengthsNm[indices[0]]) /
    Math.max(1, indices.length - 1);
  const equivalentWidthErrNm = (1.5 * Math.sqrt(fwhmNm * avgStep)) / Math.max(5, snr);

  const shiftNm = observedWavelengthNm - line.wavelengthNm;
  const radialVelocityKmS = dopplerRadialVelocityKmS(observedWavelengthNm, line.wavelengthNm);
  const centroidErrNm = fwhmNm / (2.355 * Math.max(5, snr * depth));
  const radialVelocityErrKmS = (CONSTANTS.cKmS * centroidErrNm) / line.wavelengthNm;

  return {
    line,
    restWavelengthNm: line.wavelengthNm,
    observedWavelengthNm,
    shiftNm,
    radialVelocityKmS,
    radialVelocityErrKmS,
    equivalentWidthNm: ew,
    equivalentWidthErrNm,
    fwhmNm,
    depth,
    continuum,
    snr,
  };
}

/**
 * Robust combined radial velocity from several line measurements.
 * Uses the median and rejects outliers beyond 3 × (1.4826 · MAD), which removes lines
 * biased by unresolved blends, then returns the inverse-variance weighted mean of survivors.
 */
export function robustRadialVelocity(
  measurements: LineMeasurement[]
): { rv: number; err: number; count: number; rejected: number } | null {
  const valid = measurements.filter(
    (m) =>
      m.line.symbol !== 'TiO' &&
      m.line.ion !== 'CH' &&
      Number.isFinite(m.radialVelocityKmS) &&
      m.radialVelocityErrKmS > 0
  );
  if (valid.length === 0) return null;

  const sorted = valid.map((m) => m.radialVelocityKmS).sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const deviations = sorted.map((v) => Math.abs(v - median)).sort((a, b) => a - b);
  const mad = deviations[Math.floor(deviations.length / 2)];
  const threshold = Math.max(15, 3 * 1.4826 * mad);

  const kept = valid.filter((m) => Math.abs(m.radialVelocityKmS - median) <= threshold);
  const pool = kept.length > 0 ? kept : valid;

  let sumW = 0;
  let sumWV = 0;
  for (const m of pool) {
    const w = 1 / (m.radialVelocityErrKmS * m.radialVelocityErrKmS);
    sumW += w;
    sumWV += w * m.radialVelocityKmS;
  }

  const meanRV = sumWV / sumW;
  // Combine formal error with the scatter of the retained lines (more honest for real data)
  const scatter =
    pool.length > 1
      ? Math.sqrt(pool.reduce((acc, m) => acc + (m.radialVelocityKmS - meanRV) ** 2, 0) / (pool.length - 1)) /
        Math.sqrt(pool.length)
      : 0;

  return {
    rv: meanRV,
    err: Math.max(Math.sqrt(1 / sumW), scatter),
    count: pool.length,
    rejected: valid.length - pool.length,
  };
}

/**
 * Parses a tabular spectrum file (CSV, TSV, or whitespace-delimited ASCII).
 * Automatically converts wavelengths from Angstroms to nanometers if median(lambda) > 1500.
 */
export function parseTabularSpectrum(content: string, filename = 'uploaded-spectrum.csv'): Spectrum {
  const lines = content.split(/\r?\n/);
  const wavelengths: number[] = [];
  const fluxes: number[] = [];
  const errors: number[] = [];
  let hasErrors = true;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) continue;

    const parts = trimmed.split(/[\s,;]+/).filter(Boolean);
    if (parts.length < 2) continue;

    const w = Number(parts[0]);
    const f = Number(parts[1]);
    if (!Number.isFinite(w) || !Number.isFinite(f) || w <= 0) continue;

    wavelengths.push(w);
    fluxes.push(f);

    if (parts.length >= 3 && Number.isFinite(Number(parts[2])) && Number(parts[2]) > 0) {
      errors.push(Number(parts[2]));
    } else {
      hasErrors = false;
    }
  }

  if (wavelengths.length < 5) {
    throw new Error(
      'El archivo no contiene suficientes puntos espectrales válidos (mínimo 5 filas numéricas: longitud de onda, flujo).'
    );
  }

  // Sort by ascending wavelength
  const order = wavelengths.map((_, idx) => idx).sort((a, b) => wavelengths[a] - wavelengths[b]);
  const sortedW = order.map((i) => wavelengths[i]);
  const sortedF = order.map((i) => fluxes[i]);
  const sortedE = hasErrors && errors.length === wavelengths.length ? order.map((i) => errors[i]) : undefined;

  // Detect Angstroms vs nm (optical/NIR spectra in Angstroms typically > 1500)
  const medianW = sortedW[Math.floor(sortedW.length / 2)];
  const convertedFromAngstrom = medianW > 1500;
  const wavelengthsNm = convertedFromAngstrom ? sortedW.map((w) => w / 10) : sortedW;

  return {
    name: filename.replace(/\.[^.]+$/, ''),
    wavelengthsNm,
    fluxes: sortedF,
    fluxErrors: sortedE,
    source: `Archivo usuario (${filename})`,
    metadata: {
      points: wavelengthsNm.length,
      originalUnit: convertedFromAngstrom ? 'Angstrom' : 'nm',
    },
  };
}

/**
 * Lightweight 1D FITS spectrum parser (Primary HDU with BITPIX = -32 or -64).
 * Reads standard FITS 80-byte ASCII header cards: NAXIS1, BITPIX, CRVAL1, CDELT1/CD1_1, CRPIX1, CUNIT1.
 */
export function parseFits1DSpectrum(buffer: ArrayBuffer, filename = 'spectrum.fits'): Spectrum {
  const bytes = new Uint8Array(buffer);
  const decoder = new TextDecoder('ascii');
  const headers: Record<string, string> = {};

  let headerEndByte = 0;
  for (let offset = 0; offset + 80 <= bytes.length; offset += 80) {
    const card = decoder.decode(bytes.subarray(offset, offset + 80));
    const keyword = card.slice(0, 8).trim();
    if (keyword === 'END') {
      headerEndByte = Math.ceil((offset + 80) / 2880) * 2880;
      break;
    }
    if (card[8] === '=') {
      const valuePart = card.slice(9).split('/')[0].trim().replace(/^'|'$/g, '').trim();
      headers[keyword] = valuePart;
    }
  }

  if (headerEndByte === 0) {
    throw new Error('Cabecera FITS inválida: no se encontró la tarjeta END.');
  }

  const bitpix = parseInt(headers['BITPIX'] || '0', 10);
  const naxis1 = parseInt(headers['NAXIS1'] || '0', 10);
  const crval1 = parseFloat(headers['CRVAL1'] || 'NaN');
  const cdelt1 = parseFloat(headers['CDELT1'] || headers['CD1_1'] || 'NaN');
  const crpix1 = parseFloat(headers['CRPIX1'] || '1');

  if (!naxis1 || naxis1 < 5 || !Number.isFinite(crval1) || !Number.isFinite(cdelt1)) {
    throw new Error(
      'FITS 1D incompleto: se requieren NAXIS1, CRVAL1 y CDELT1 (o CD1_1) en la cabecera primaria.'
    );
  }
  if (bitpix !== -32 && bitpix !== -64) {
    throw new Error(`Formato BITPIX=${bitpix} no soportado aún (se admite -32 y -64 IEEE float).`);
  }

  const view = new DataView(buffer, headerEndByte);
  const bytesPerPixel = Math.abs(bitpix) / 8;
  if (headerEndByte + naxis1 * bytesPerPixel > buffer.byteLength) {
    throw new Error('Archivo FITS truncado: el bloque de datos es menor que NAXIS1.');
  }

  const rawWavelengths = new Array<number>(naxis1);
  const fluxes = new Array<number>(naxis1);
  const isLogLambda = (headers['DC-FLAG'] || '0') === '1';

  for (let i = 0; i < naxis1; i++) {
    const rawCoord = crval1 + (i + 1 - crpix1) * cdelt1;
    rawWavelengths[i] = isLogLambda ? Math.pow(10, rawCoord) : rawCoord;
    fluxes[i] =
      bitpix === -32
        ? view.getFloat32(i * 4, false)
        : view.getFloat64(i * 8, false);
  }

  const medianW = rawWavelengths[Math.floor(naxis1 / 2)];
  const isAngstrom = (headers['CUNIT1'] || '').toLowerCase().includes('ang') || medianW > 1500;
  const wavelengthsNm = isAngstrom ? rawWavelengths.map((w) => w / 10) : rawWavelengths;

  return {
    name: headers['OBJECT'] || filename.replace(/\.[^.]+$/, ''),
    wavelengthsNm,
    fluxes,
    source: `FITS 1D (${filename})`,
    metadata: {
      points: naxis1,
      bitpix,
      originalUnit: isAngstrom ? 'Angstrom' : 'nm',
    },
  };
}
