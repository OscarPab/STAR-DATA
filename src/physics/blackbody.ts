import { BlackbodyFitResult } from '../types';
import { CONSTANTS } from './constants';

/**
 * Spectral radiance B_lambda(lambda, T) from Planck's law.
 *
 *   B_lambda(lambda, T) = (2 h c^2 / lambda^5) / (exp(h c / (lambda k_B T)) - 1)
 *
 * @param wavelengthNm Wavelength in nanometers (must be > 0)
 * @param temperatureK Effective temperature in Kelvin (must be > 0)
 * @returns Spectral radiance in W m^-2 sr^-1 nm^-1
 */
export function planckRadianceNm(wavelengthNm: number, temperatureK: number): number {
  if (wavelengthNm <= 0 || temperatureK <= 0) {
    throw new RangeError('Wavelength and temperature must be strictly positive.');
  }

  const lambdaM = wavelengthNm * 1e-9;
  const exponent = (CONSTANTS.h * CONSTANTS.c) / (lambdaM * CONSTANTS.kB * temperatureK);

  // Guard against floating-point overflow in exp()
  if (exponent > 700) return 0;

  const numerator = 2 * CONSTANTS.h * CONSTANTS.c * CONSTANTS.c;
  const denominator = Math.pow(lambdaM, 5) * Math.expm1(exponent);
  // Convert from W m^-2 sr^-1 m^-1 to W m^-2 sr^-1 nm^-1 (factor 1e-9)
  return (numerator / denominator) * 1e-9;
}

/**
 * Wien's displacement law: peak wavelength (nm) for a blackbody at temperature T (K).
 */
export function wienPeakWavelengthNm(temperatureK: number): number {
  if (temperatureK <= 0) {
    throw new RangeError('Temperature must be strictly positive.');
  }
  return CONSTANTS.wienBNmK / temperatureK;
}

/**
 * Inverse Wien's displacement law: estimated temperature (K) from peak wavelength (nm).
 */
export function wienTemperatureFromPeakNm(peakWavelengthNm: number): number {
  if (peakWavelengthNm <= 0) {
    throw new RangeError('Peak wavelength must be strictly positive.');
  }
  return CONSTANTS.wienBNmK / peakWavelengthNm;
}

/**
 * Photometric effective temperature estimate from Johnson (B - V) color index.
 * Reference: Ballesteros, F. J. (2012), Europhysics Letters, 97(3), 34008.
 */
export function estimateTeffFromBV(bv: number): number {
  const clampedBV = Math.max(-0.4, Math.min(2.0, bv));
  return 4600 * (1 / (0.92 * clampedBV + 1.7) + 1 / (0.92 * clampedBV + 0.62));
}

/**
 * Fits a scaled Planck blackbody curve alpha * B_lambda(T) to observed (wavelengthNm, flux) data
 * using weighted least squares with analytical scale projection and golden-section refinement.
 *
 * Uncertainty sigma_T is estimated from the local curvature of chi^2(T) near the minimum:
 *   sigma_T = sqrt(2 / (d^2 chi^2 / dT^2)) * sqrt(max(1, chi^2_red))
 */
export function fitBlackbodyTemperature(
  wavelengthsNm: number[],
  fluxes: number[],
  fluxErrors?: number[],
  tMinK = 2000,
  tMaxK = 50000
): BlackbodyFitResult {
  if (wavelengthsNm.length < 3 || wavelengthsNm.length !== fluxes.length) {
    throw new Error('At least 3 matching (wavelength, flux) points are required to fit a blackbody.');
  }

  const n = wavelengthsNm.length;
  const maxFlux = Math.max(...fluxes.map(Math.abs), 1e-30);
  const weights = fluxes.map((_, i) => {
    if (fluxErrors && fluxErrors[i] && fluxErrors[i] > 0) {
      return 1 / (fluxErrors[i] * fluxErrors[i]);
    }
    const defaultSigma = 0.02 * maxFlux;
    return 1 / (defaultSigma * defaultSigma);
  });

  const evaluate = (T: number) => {
    let sumWFB = 0;
    let sumWBB = 0;
    const B = new Array<number>(n);

    for (let i = 0; i < n; i++) {
      const bVal = planckRadianceNm(wavelengthsNm[i], T);
      B[i] = bVal;
      sumWFB += weights[i] * fluxes[i] * bVal;
      sumWBB += weights[i] * bVal * bVal;
    }

    const scale = sumWBB > 0 ? sumWFB / sumWBB : 0;
    let chi2 = 0;
    for (let i = 0; i < n; i++) {
      const residual = fluxes[i] - scale * B[i];
      chi2 += weights[i] * residual * residual;
    }

    return { chi2, scale, B };
  };

  // Step 1: Coarse logarithmic grid search to avoid local minima
  const gridSteps = 80;
  const logMin = Math.log(tMinK);
  const logMax = Math.log(tMaxK);
  let bestIdx = 0;
  let bestChi2 = Infinity;
  const gridTemps: number[] = [];

  for (let i = 0; i <= gridSteps; i++) {
    const T = Math.exp(logMin + ((logMax - logMin) * i) / gridSteps);
    gridTemps.push(T);
    const { chi2 } = evaluate(T);
    if (chi2 < bestChi2) {
      bestChi2 = chi2;
      bestIdx = i;
    }
  }

  // Step 2: Golden-section search around the best bracket
  let a = gridTemps[Math.max(0, bestIdx - 2)];
  let b = gridTemps[Math.min(gridSteps, bestIdx + 2)];
  const phi = (Math.sqrt(5) - 1) / 2;

  let c = b - phi * (b - a);
  let d = a + phi * (b - a);
  let fc = evaluate(c).chi2;
  let fd = evaluate(d).chi2;

  for (let iter = 0; iter < 55; iter++) {
    if (fc < fd) {
      b = d;
      d = c;
      fd = fc;
      c = b - phi * (b - a);
      fc = evaluate(c).chi2;
    } else {
      a = c;
      c = d;
      fc = fd;
      d = a + phi * (b - a);
      fd = evaluate(d).chi2;
    }
    if (b - a < 0.1) break;
  }

  const bestT = 0.5 * (a + b);
  const bestEval = evaluate(bestT);
  const dof = Math.max(1, n - 2);
  const reducedChi2 = bestEval.chi2 / dof;

  // Estimate uncertainty from second derivative of chi^2(T)
  const deltaT = Math.max(5, bestT * 0.005);
  const chi2Plus = evaluate(Math.min(tMaxK, bestT + deltaT)).chi2;
  const chi2Minus = evaluate(Math.max(tMinK, bestT - deltaT)).chi2;
  const d2Chi2 = (chi2Plus - 2 * bestEval.chi2 + chi2Minus) / (deltaT * deltaT);

  let temperatureErrK = deltaT;
  if (d2Chi2 > 0) {
    temperatureErrK = Math.sqrt(2 / d2Chi2) * Math.sqrt(Math.max(1, reducedChi2));
  }
  temperatureErrK = Math.min(bestT * 0.5, Math.max(1, temperatureErrK));

  // Coefficient of determination R^2
  const meanFlux = fluxes.reduce((acc, v) => acc + v, 0) / n;
  let ssTot = 0;
  let ssRes = 0;
  const fittedFluxes = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    const modelVal = bestEval.scale * bestEval.B[i];
    fittedFluxes[i] = modelVal;
    ssTot += (fluxes[i] - meanFlux) ** 2;
    ssRes += (fluxes[i] - modelVal) ** 2;
  }
  const rSquared = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;

  return {
    temperatureK: bestT,
    temperatureErrK,
    scale: bestEval.scale,
    wienPeakNm: wienPeakWavelengthNm(bestT),
    reducedChi2,
    rSquared,
    fittedFluxes,
  };
}
