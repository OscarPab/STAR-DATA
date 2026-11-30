import { DerivedPhysicalParams, MeasuredValue, SpectralClass, StarRecord } from '../types';
import { CONSTANTS } from './constants';
import { wienPeakWavelengthNm } from './blackbody';

/**
 * Converts trigonometric parallax (mas) to distance in parsecs and light-years,
 * with first-order Gaussian error propagation.
 */
export function parallaxToDistance(
  parallaxMas: number,
  parallaxErrMas?: number
): { distancePc: MeasuredValue; distanceLy: MeasuredValue } {
  if (parallaxMas <= 0) {
    throw new RangeError('Parallax must be strictly positive.');
  }

  const pc = 1000 / parallaxMas;
  const ly = pc * CONSTANTS.pcToLy;
  const relErr = parallaxErrMas && parallaxErrMas > 0 ? parallaxErrMas / parallaxMas : undefined;

  return {
    distancePc: {
      value: pc,
      uncertainty: relErr !== undefined ? pc * relErr : undefined,
      unit: 'pc',
    },
    distanceLy: {
      value: ly,
      uncertainty: relErr !== undefined ? ly * relErr : undefined,
      unit: 'ly',
    },
  };
}

/**
 * Computes absolute visual magnitude M_V from apparent magnitude m_V and distance (pc):
 *   M_V = m_V - 5 log10(d_pc) + 5
 */
export function apparentToAbsoluteMagnitude(
  apparentMagV: number,
  distancePc: number,
  distanceErrPc?: number
): MeasuredValue {
  if (distancePc <= 0) {
    throw new RangeError('Distance must be strictly positive.');
  }
  const absMag = apparentMagV - 5 * Math.log10(distancePc) + 5;
  const uncertainty =
    distanceErrPc && distanceErrPc > 0
      ? (5 / Math.LN10) * (distanceErrPc / distancePc)
      : undefined;

  return { value: absMag, uncertainty, unit: 'mag' };
}

/**
 * Bolometric correction BC_V(T_eff) polynomial calibration.
 * Reference: Torres, G. (2010), AJ, 140, 1158 (corrected Flower 1996 polynomial).
 */
export function bolometricCorrectionV(teffK: number): number {
  const t = Math.max(2500, Math.min(45000, teffK));
  const x = Math.log10(t);

  if (x < 3.7) {
    return (
      -0.190537291496456e5 +
      0.155144866764412e5 * x -
      0.421278819301717e4 * x ** 2 +
      0.381476328422343e3 * x ** 3
    );
  }
  if (x < 3.9) {
    return (
      -0.370510203809015e5 +
      0.385672629965804e5 * x -
      0.150651486316025e5 * x ** 2 +
      0.261724637119416e4 * x ** 3 -
      0.170623810323864e3 * x ** 4
    );
  }
  return (
    -0.118115450538963e6 +
    0.137145973583929e6 * x -
    0.636233812100225e5 * x ** 2 +
    0.147412923562646e5 * x ** 3 -
    0.170587278406872e4 * x ** 4 +
    0.78873172180499e2 * x ** 5
  );
}

/**
 * Computes bolometric luminosity (L / L_sun) from M_V and T_eff via BC_V.
 */
export function luminosityFromAbsoluteMag(
  absMagV: number,
  teffK: number,
  absMagErr?: number
): MeasuredValue {
  const bc = bolometricCorrectionV(teffK);
  const mBol = absMagV + bc;
  const lumSolar = Math.pow(10, -0.4 * (mBol - CONSTANTS.solarMbol));
  const uncertainty =
    absMagErr && absMagErr > 0 ? lumSolar * (0.4 * Math.LN10 * absMagErr) : undefined;

  return { value: lumSolar, uncertainty, unit: 'L☉' };
}

/**
 * Stefan-Boltzmann law for stellar radius:
 *   R / R_sun = sqrt(L / L_sun) * (T_eff,sun / T_eff)^2
 */
export function radiusFromStefanBoltzmann(
  luminositySolar: number,
  teffK: number,
  luminosityErrSolar?: number,
  teffErrK?: number
): MeasuredValue {
  if (luminositySolar <= 0 || teffK <= 0) {
    throw new RangeError('Luminosity and effective temperature must be strictly positive.');
  }

  const radius = Math.sqrt(luminositySolar) * Math.pow(CONSTANTS.solarTeffK / teffK, 2);

  let relVar = 0;
  if (luminosityErrSolar && luminosityErrSolar > 0) {
    relVar += (0.5 * (luminosityErrSolar / luminositySolar)) ** 2;
  }
  if (teffErrK && teffErrK > 0) {
    relVar += (2 * (teffErrK / teffK)) ** 2;
  }

  return {
    value: radius,
    uncertainty: relVar > 0 ? radius * Math.sqrt(relVar) : undefined,
    unit: 'R☉',
  };
}

/**
 * Stefan-Boltzmann law for bolometric luminosity:
 *   L / L_sun = (R / R_sun)^2 * (T_eff / T_eff,sun)^4
 */
export function luminosityFromStefanBoltzmann(
  radiusSolar: number,
  teffK: number,
  radiusErrSolar?: number,
  teffErrK?: number
): MeasuredValue {
  if (radiusSolar <= 0 || teffK <= 0) {
    throw new RangeError('Radius and effective temperature must be strictly positive.');
  }

  const lum = radiusSolar * radiusSolar * Math.pow(teffK / CONSTANTS.solarTeffK, 4);

  let relVar = 0;
  if (radiusErrSolar && radiusErrSolar > 0) {
    relVar += (2 * (radiusErrSolar / radiusSolar)) ** 2;
  }
  if (teffErrK && teffErrK > 0) {
    relVar += (4 * (teffErrK / teffK)) ** 2;
  }

  return {
    value: lum,
    uncertainty: relVar > 0 ? lum * Math.sqrt(relVar) : undefined,
    unit: 'L☉',
  };
}

/**
 * Computes surface gravity log10(g [cm s^-2]) from stellar mass and radius in solar units.
 */
export function surfaceGravityLogG(
  massSolar: number,
  radiusSolar: number,
  massErrSolar?: number,
  radiusErrSolar?: number
): MeasuredValue {
  if (massSolar <= 0 || radiusSolar <= 0) {
    throw new RangeError('Mass and radius must be strictly positive.');
  }

  const gSI = (CONSTANTS.solarGM * massSolar) / Math.pow(radiusSolar * CONSTANTS.solarRadiusM, 2);
  const gCGS = gSI * 100; // m/s^2 -> cm/s^2
  const logG = Math.log10(gCGS);

  let relVar = 0;
  if (massErrSolar && massErrSolar > 0) relVar += (massErrSolar / massSolar) ** 2;
  if (radiusErrSolar && radiusErrSolar > 0) relVar += (2 * (radiusErrSolar / radiusSolar)) ** 2;

  return {
    value: logG,
    uncertainty: relVar > 0 ? Math.sqrt(relVar) / Math.LN10 : undefined,
    unit: 'dex (cgs)',
  };
}

/**
 * Estimates MK spectral class from effective temperature (Pecaut & Mamajek 2013 scale).
 */
export function classifySpectralClassFromTeff(teffK: number): SpectralClass {
  if (teffK >= 30000) return 'O';
  if (teffK >= 10000) return 'B';
  if (teffK >= 7300) return 'A';
  if (teffK >= 6000) return 'F';
  if (teffK >= 5300) return 'G';
  if (teffK >= 3900) return 'K';
  return 'M';
}

/**
 * Derives self-consistent astrophysical parameters from a StarRecord using parallax,
 * apparent magnitude, bolometric correction, and Stefan-Boltzmann relations.
 */
export function deriveStellarParameters(star: StarRecord): DerivedPhysicalParams {
  const wienPeakNm = wienPeakWavelengthNm(star.teffK);
  const bc = bolometricCorrectionV(star.teffK);
  const spectralClassEstimate = classifySpectralClassFromTeff(star.teffK);

  let distancePc: MeasuredValue | undefined;
  let distanceLy: MeasuredValue | undefined;

  if (star.parallaxMas && star.parallaxMas > 0) {
    const d = parallaxToDistance(star.parallaxMas, star.parallaxErrMas);
    distancePc = d.distancePc;
    distanceLy = d.distanceLy;
  } else if (star.distanceLy > 0) {
    distanceLy = { value: star.distanceLy, uncertainty: star.distanceErrLy, unit: 'ly' };
    distancePc = {
      value: star.distanceLy / CONSTANTS.pcToLy,
      uncertainty: star.distanceErrLy ? star.distanceErrLy / CONSTANTS.pcToLy : undefined,
      unit: 'pc',
    };
  }

  let absoluteMagV: MeasuredValue | undefined;
  let luminositySolar: MeasuredValue | undefined;
  let radiusSolar: MeasuredValue | undefined;

  if (distancePc && distancePc.value > 0 && Number.isFinite(star.magnitudeV)) {
    absoluteMagV = apparentToAbsoluteMagnitude(
      star.magnitudeV,
      distancePc.value,
      distancePc.uncertainty
    );
    luminositySolar = luminosityFromAbsoluteMag(
      absoluteMagV.value,
      star.teffK,
      absoluteMagV.uncertainty
    );
  } else if (star.luminositySolar && star.luminositySolar > 0) {
    luminositySolar = {
      value: star.luminositySolar,
      uncertainty: star.luminosityErrSolar,
      unit: 'L☉',
    };
  }

  if (luminositySolar && luminositySolar.value > 0) {
    radiusSolar = radiusFromStefanBoltzmann(
      luminositySolar.value,
      star.teffK,
      luminositySolar.uncertainty,
      star.teffErrK
    );
  }

  let surfaceGravity: MeasuredValue | undefined;
  const rVal = star.radiusSolar ?? radiusSolar?.value;
  if (star.massSolar && star.massSolar > 0 && rVal && rVal > 0) {
    surfaceGravity = surfaceGravityLogG(
      star.massSolar,
      rVal,
      star.massErrSolar,
      star.radiusErrSolar ?? radiusSolar?.uncertainty
    );
  }

  return {
    wienPeakNm,
    distancePc,
    distanceLy,
    absoluteMagV,
    bolometricCorrection: bc,
    luminositySolar,
    radiusSolar,
    surfaceGravityLogG: surfaceGravity,
    spectralClassEstimate,
  };
}
