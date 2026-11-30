import { AtomicLine } from '../types';

/**
 * Curated catalog of prominent optical/near-IR stellar absorption lines and molecular bands.
 * Air and vacuum wavelengths from the NIST Atomic Spectra Database (Kramida et al., 2023)
 * and standard MK spectral classification atlases (Gray & Corbally, 2009).
 */
export const ATOMIC_LINES: AtomicLine[] = [
  // Hydrogen Balmer series (prominent in A, F, B, G stars; peak around ~9,500 K)
  {
    wavelengthNm: 656.280,
    vacuumWavelengthNm: 656.461,
    element: 'Hidrógeno',
    symbol: 'H',
    ion: 'H I',
    name: 'Hα',
    relativeStrength: 0.95,
    minTempK: 3800,
    maxTempK: 35000,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 486.133,
    vacuumWavelengthNm: 486.268,
    element: 'Hidrógeno',
    symbol: 'H',
    ion: 'H I',
    name: 'Hβ',
    relativeStrength: 0.85,
    minTempK: 4200,
    maxTempK: 35000,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 434.047,
    vacuumWavelengthNm: 434.168,
    element: 'Hidrógeno',
    symbol: 'H',
    ion: 'H I',
    name: 'Hγ',
    relativeStrength: 0.72,
    minTempK: 4500,
    maxTempK: 35000,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 410.174,
    vacuumWavelengthNm: 410.289,
    element: 'Hidrógeno',
    symbol: 'H',
    ion: 'H I',
    name: 'Hδ',
    relativeStrength: 0.62,
    minTempK: 4800,
    maxTempK: 35000,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },

  // Helium (only excited in hot O and B photospheres, Teff > 10,500 K)
  {
    wavelengthNm: 468.571,
    vacuumWavelengthNm: 468.702,
    element: 'Helio',
    symbol: 'He',
    ion: 'He II',
    name: 'He II 468.6',
    relativeStrength: 0.65,
    minTempK: 28000,
    maxTempK: 55000,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 587.562,
    vacuumWavelengthNm: 587.725,
    element: 'Helio',
    symbol: 'He',
    ion: 'He I',
    name: 'He I D₃',
    relativeStrength: 0.60,
    minTempK: 11000,
    maxTempK: 40000,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 447.148,
    vacuumWavelengthNm: 447.273,
    element: 'Helio',
    symbol: 'He',
    ion: 'He I',
    name: 'He I 447.1',
    relativeStrength: 0.68,
    minTempK: 10500,
    maxTempK: 38000,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 402.619,
    vacuumWavelengthNm: 402.733,
    element: 'Helio',
    symbol: 'He',
    ion: 'He I',
    name: 'He I 402.6',
    relativeStrength: 0.52,
    minTempK: 11000,
    maxTempK: 36000,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },

  // Calcium (Ca II H & K dominate F, G, K; Ca I 422.7 strong in K, M)
  {
    wavelengthNm: 393.366,
    vacuumWavelengthNm: 393.478,
    element: 'Calcio',
    symbol: 'Ca',
    ion: 'Ca II',
    name: 'Ca II K',
    relativeStrength: 0.92,
    minTempK: 3200,
    maxTempK: 11000,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 396.847,
    vacuumWavelengthNm: 396.959,
    element: 'Calcio',
    symbol: 'Ca',
    ion: 'Ca II',
    name: 'Ca II H',
    relativeStrength: 0.85,
    minTempK: 3200,
    maxTempK: 11000,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 422.673,
    vacuumWavelengthNm: 422.792,
    element: 'Calcio',
    symbol: 'Ca',
    ion: 'Ca I',
    name: 'Ca I 422.7',
    relativeStrength: 0.65,
    minTempK: 2800,
    maxTempK: 6500,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },

  // Sodium D doublet (strong in G, K, M stars)
  {
    wavelengthNm: 588.995,
    vacuumWavelengthNm: 589.158,
    element: 'Sodio',
    symbol: 'Na',
    ion: 'Na I',
    name: 'Na I D₂',
    relativeStrength: 0.78,
    minTempK: 2600,
    maxTempK: 7500,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 589.592,
    vacuumWavelengthNm: 589.756,
    element: 'Sodio',
    symbol: 'Na',
    ion: 'Na I',
    name: 'Na I D₁',
    relativeStrength: 0.72,
    minTempK: 2600,
    maxTempK: 7500,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },

  // Magnesium b triplet & Mg II 448.1
  {
    wavelengthNm: 518.360,
    vacuumWavelengthNm: 518.505,
    element: 'Magnesio',
    symbol: 'Mg',
    ion: 'Mg I',
    name: 'Mg I b₁',
    relativeStrength: 0.70,
    minTempK: 3500,
    maxTempK: 7800,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 517.268,
    vacuumWavelengthNm: 517.413,
    element: 'Magnesio',
    symbol: 'Mg',
    ion: 'Mg I',
    name: 'Mg I b₂',
    relativeStrength: 0.62,
    minTempK: 3500,
    maxTempK: 7800,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 448.120,
    vacuumWavelengthNm: 448.245,
    element: 'Magnesio',
    symbol: 'Mg',
    ion: 'Mg II',
    name: 'Mg II 448.1',
    relativeStrength: 0.55,
    minTempK: 7500,
    maxTempK: 18000,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },

  // Iron (prominent across F, G, K stars)
  {
    wavelengthNm: 438.355,
    vacuumWavelengthNm: 438.478,
    element: 'Hierro',
    symbol: 'Fe',
    ion: 'Fe I',
    name: 'Fe I 438.4',
    relativeStrength: 0.58,
    minTempK: 3200,
    maxTempK: 7800,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 526.954,
    vacuumWavelengthNm: 527.101,
    element: 'Hierro',
    symbol: 'Fe',
    ion: 'Fe I',
    name: 'Fe I E₂',
    relativeStrength: 0.52,
    minTempK: 3400,
    maxTempK: 7500,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 404.581,
    vacuumWavelengthNm: 404.696,
    element: 'Hierro',
    symbol: 'Fe',
    ion: 'Fe I',
    name: 'Fe I 404.6',
    relativeStrength: 0.50,
    minTempK: 3400,
    maxTempK: 7600,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },

  // Silicon (Si II red doublet in A/B stars — properly labeled Si II)
  {
    wavelengthNm: 634.711,
    vacuumWavelengthNm: 634.886,
    element: 'Silicio',
    symbol: 'Si',
    ion: 'Si II',
    name: 'Si II 634.7',
    relativeStrength: 0.48,
    minTempK: 8000,
    maxTempK: 22000,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },
  {
    wavelengthNm: 637.137,
    vacuumWavelengthNm: 637.313,
    element: 'Silicio',
    symbol: 'Si',
    ion: 'Si II',
    name: 'Si II 637.1',
    relativeStrength: 0.42,
    minTempK: 8000,
    maxTempK: 22000,
    reference: 'NIST ASD (Kramida et al. 2023)',
  },

  // CH G-band (characteristic of G and K stars)
  {
    wavelengthNm: 430.790,
    vacuumWavelengthNm: 430.911,
    element: 'Carbono / CH',
    symbol: 'C',
    ion: 'CH',
    name: 'Banda G (CH)',
    relativeStrength: 0.60,
    minTempK: 4200,
    maxTempK: 6500,
    reference: 'Gray & Corbally (2009)',
  },

  // TiO molecular bands (defining features of cool M-type stars, Teff < 4,000 K)
  {
    wavelengthNm: 495.450,
    element: 'Óxido de Titanio',
    symbol: 'TiO',
    ion: 'TiO α',
    name: 'TiO 495.5',
    relativeStrength: 0.68,
    minTempK: 2400,
    maxTempK: 4100,
    reference: 'Gray & Corbally (2009)',
  },
  {
    wavelengthNm: 544.830,
    element: 'Óxido de Titanio',
    symbol: 'TiO',
    ion: 'TiO α',
    name: 'TiO 544.8',
    relativeStrength: 0.72,
    minTempK: 2400,
    maxTempK: 4100,
    reference: 'Gray & Corbally (2009)',
  },
  {
    wavelengthNm: 615.860,
    element: 'Óxido de Titanio',
    symbol: 'TiO',
    ion: 'TiO γ′',
    name: 'TiO 615.9',
    relativeStrength: 0.78,
    minTempK: 2400,
    maxTempK: 4100,
    reference: 'Gray & Corbally (2009)',
  },
  {
    wavelengthNm: 705.440,
    element: 'Óxido de Titanio',
    symbol: 'TiO',
    ion: 'TiO γ',
    name: 'TiO 705.4',
    relativeStrength: 0.88,
    minTempK: 2400,
    maxTempK: 4100,
    reference: 'Gray & Corbally (2009)',
  },
];

/**
 * Returns atomic/molecular lines physically expected in a stellar photosphere at `teffK`,
 * optionally restricted to a wavelength range [minNm, maxNm].
 */
export function getActiveLinesForTemperature(
  teffK: number,
  minNm = 380,
  maxNm = 750
): AtomicLine[] {
  return ATOMIC_LINES.filter(
    (line) =>
      teffK >= line.minTempK &&
      teffK <= line.maxTempK &&
      line.wavelengthNm >= minNm &&
      line.wavelengthNm <= maxNm
  );
}

/**
 * Smooth temperature activation factor (0–1) representing Saha-Boltzmann excitation envelope
 * for a given spectral line at effective temperature `teffK`.
 */
export function lineThermalWeight(line: AtomicLine, teffK: number): number {
  if (teffK < line.minTempK * 0.85 || teffK > line.maxTempK * 1.15) return 0;
  // Log-temperature midpoint for smooth bell-shaped excitation curve
  const logT = Math.log10(teffK);
  const logMin = Math.log10(line.minTempK);
  const logMax = Math.log10(line.maxTempK);
  const logMid = 0.5 * (logMin + logMax);
  const sigma = Math.max(0.12, (logMax - logMin) * 0.42);
  const z = (logT - logMid) / sigma;
  return Math.exp(-0.5 * z * z);
}
