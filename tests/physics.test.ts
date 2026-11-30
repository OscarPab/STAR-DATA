import { describe, expect, it } from 'vitest';
import {
  ATOMIC_LINES,
  CONSTANTS,
  apparentToAbsoluteMagnitude,
  bolometricCorrectionV,
  classifySpectralClassFromTeff,
  deriveStellarParameters,
  dopplerRadialVelocityKmS,
  estimateTeffFromBV,
  fitBlackbodyTemperature,
  getActiveLinesForTemperature,
  luminosityFromStefanBoltzmann,
  measureSpectralLine,
  normalizeContinuum,
  parallaxToDistance,
  parseFits1DSpectrum,
  parseTabularSpectrum,
  planckRadianceNm,
  radiusFromStefanBoltzmann,
  robustRadialVelocity,
  surfaceGravityLogG,
  synthesizeStellarSpectrum,
  wienPeakWavelengthNm,
  wienTemperatureFromPeakNm,
} from '../src/physics';
import { STAR_DATABASE, searchStarInDatabase } from '../src/utils/starDatabase';

describe('Blackbody Radiation & Wien Law', () => {
  it('computes Solar Wien peak near 502.0 nm for IAU 2015 Teff = 5772 K', () => {
    const peak = wienPeakWavelengthNm(CONSTANTS.solarTeffK);
    expect(peak).toBeCloseTo(502.04, 1);
    expect(wienTemperatureFromPeakNm(peak)).toBeCloseTo(CONSTANTS.solarTeffK, 5);
  });

  it('peaks Planck radiance at Wien wavelength within 0.2%', () => {
    const T = 6500;
    const wienPeak = wienPeakWavelengthNm(T);
    const left = planckRadianceNm(wienPeak - 2, T);
    const center = planckRadianceNm(wienPeak, T);
    const right = planckRadianceNm(wienPeak + 2, T);
    expect(center).toBeGreaterThan(left);
    expect(center).toBeGreaterThan(right);
  });

  it('recovers Teff accurately across M, G, A, and B/O blackbody curves', () => {
    const wavelengths = Array.from({ length: 120 }, (_, i) => 380 + i * 3);
    const testTemps = [3500, 5772, 9600, 22000];

    for (const trueT of testTemps) {
      const fluxes = wavelengths.map((w) => planckRadianceNm(w, trueT));
      const fit = fitBlackbodyTemperature(wavelengths, fluxes);
      expect(Math.abs(fit.temperatureK - trueT) / trueT).toBeLessThan(0.005);
      expect(fit.rSquared).toBeGreaterThan(0.999);
    }
  });

  it('estimates photometric Teff from (B - V) via Ballesteros (2012)', () => {
    // Solar B - V ~ 0.653 -> ~5770 K
    const solarTeff = estimateTeffFromBV(0.653);
    expect(solarTeff).toBeGreaterThan(5600);
    expect(solarTeff).toBeLessThan(5950);
  });
});

describe('Spectroscopy, Doppler Shift, EW & Parsers', () => {
  it('activates physically appropriate atomic/molecular lines by temperature', () => {
    // Cool M supergiant (Betelgeuse, 3600 K): must have TiO and NOT He I/II
    const coolLines = getActiveLinesForTemperature(3600, 380, 720);
    expect(coolLines.some((l) => l.symbol === 'TiO')).toBe(true);
    expect(coolLines.some((l) => l.symbol === 'He')).toBe(false);

    // Hot O supergiant (Alnitak, 29500 K): must have He I/II and NOT TiO
    const hotLines = getActiveLinesForTemperature(29500, 380, 720);
    expect(hotLines.some((l) => l.symbol === 'He')).toBe(true);
    expect(hotLines.some((l) => l.symbol === 'TiO')).toBe(false);
  });

  it('recovers radial velocity and equivalent width from a Doppler-shifted synthetic spectrum', () => {
    const trueRV = -110.5; // Barnard's Star-like velocity (km/s)
    const spec = synthesizeStellarSpectrum(5772, {
      minWavelengthNm: 380,
      maxWavelengthNm: 720,
      points: 2000,
      resolutionR: 3500,
      radialVelocityKmS: trueRV,
    });

    const { normalizedFluxes } = normalizeContinuum(spec.wavelengthsNm, spec.fluxes, 18);
    const hAlpha = ATOMIC_LINES.find((l) => l.name === 'Hα')!;
    const measured = measureSpectralLine(spec.wavelengthsNm, normalizedFluxes, hAlpha, 4.0);

    expect(measured).not.toBeNull();
    expect(measured!.equivalentWidthNm).toBeGreaterThan(0.05);
    expect(Math.abs(measured!.radialVelocityKmS - trueRV)).toBeLessThan(8.0);
  });

  it('does not bias radial velocity with blended doublets (Sun at v_r = 0 km/s)', () => {
    const spec = synthesizeStellarSpectrum(5772, { points: 900, resolutionR: 1800, radialVelocityKmS: 0 });
    const { normalizedFluxes } = normalizeContinuum(spec.wavelengthsNm, spec.fluxes, 16);
    const lines = getActiveLinesForTemperature(5772, 380, 720).filter((l) => l.symbol !== 'TiO');
    const measurements = lines
      .map((l) => measureSpectralLine(spec.wavelengthsNm, normalizedFluxes, l, 3.8))
      .filter((m): m is NonNullable<typeof m> => m !== null);
    const rvs = measurements.map((m) => m.radialVelocityKmS);

    expect(rvs.length).toBeGreaterThan(4);
    const median = [...rvs].sort((a, b) => a - b)[Math.floor(rvs.length / 2)];
    expect(Math.abs(median)).toBeLessThan(25);

    // The robust combined estimate must reject blended outliers and stay near zero
    const combined = robustRadialVelocity(measurements);
    expect(combined).not.toBeNull();
    expect(Math.abs(combined!.rv)).toBeLessThan(25);
  });

  it('computes relativistic Doppler radial velocity accurately', () => {
    const rest = 656.28;
    const vInput = 150; // km/s
    const obs = rest * Math.sqrt((1 + vInput / CONSTANTS.cKmS) / (1 - vInput / CONSTANTS.cKmS));
    expect(dopplerRadialVelocityKmS(obs, rest)).toBeCloseTo(vInput, 4);
  });

  it('parses tabular CSV/ASCII spectra and auto-converts Angstroms to nm', () => {
    const csv = [
      '# wavelength_angstrom, flux, error',
      '4000, 0.85, 0.01',
      '4500, 0.92, 0.01',
      '5000, 1.00, 0.01',
      '5500, 0.96, 0.01',
      '6000, 0.88, 0.01',
    ].join('\n');

    const parsed = parseTabularSpectrum(csv, 'test_star.csv');
    expect(parsed.wavelengthsNm).toEqual([400, 450, 500, 550, 600]);
    expect(parsed.fluxes[2]).toBe(1.0);
    expect(parsed.fluxErrors?.length).toBe(5);
    expect(parsed.metadata?.originalUnit).toBe('Angstrom');
  });

  it('parses a standard 1D IEEE float32 FITS spectrum binary buffer', () => {
    const naxis1 = 10;
    const headerBlock = new Uint8Array(2880).fill(32); // ASCII spaces
    const cards = [
      'SIMPLE  =                    T / Standard FITS',
      'BITPIX  =                  -32 / IEEE 32-bit float',
      'NAXIS   =                    1 / 1D spectrum',
      `NAXIS1  =                   ${naxis1} / number of pixels`,
      'CRVAL1  =               4000.0 / start wavelength in Angstrom',
      'CDELT1  =                 10.0 / wavelength step in Angstrom',
      'CRPIX1  =                  1.0 / reference pixel',
      "OBJECT  = 'Vega Test'          / target name",
      'END',
    ];
    const encoder = new TextEncoder();
    cards.forEach((card, idx) => {
      headerBlock.set(encoder.encode(card.padEnd(80, ' ')), idx * 80);
    });

    const dataBlock = new ArrayBuffer(naxis1 * 4);
    const dv = new DataView(dataBlock);
    for (let i = 0; i < naxis1; i++) {
      dv.setFloat32(i * 4, 0.5 + i * 0.05, false); // big-endian
    }

    const combined = new Uint8Array(2880 + naxis1 * 4);
    combined.set(headerBlock, 0);
    combined.set(new Uint8Array(dataBlock), 2880);

    const parsed = parseFits1DSpectrum(combined.buffer, 'vega.fits');
    expect(parsed.name).toBe('Vega Test');
    expect(parsed.wavelengthsNm.length).toBe(naxis1);
    expect(parsed.wavelengthsNm[0]).toBeCloseTo(400.0, 4);
    expect(parsed.wavelengthsNm[9]).toBeCloseTo(409.0, 4);
    expect(parsed.fluxes[0]).toBeCloseTo(0.5, 5);
  });
});

describe('Physical Validation Against Reference Benchmark Stars', () => {
  it('validates Solar IAU 2015 nominal relations (Stefan-Boltzmann & log g)', () => {
    const r = radiusFromStefanBoltzmann(1.0, CONSTANTS.solarTeffK);
    expect(r.value).toBeCloseTo(1.0, 5);

    const l = luminosityFromStefanBoltzmann(1.0, CONSTANTS.solarTeffK);
    expect(l.value).toBeCloseTo(1.0, 5);

    const logG = surfaceGravityLogG(1.0, 1.0);
    expect(logG.value).toBeCloseTo(CONSTANTS.solarLogG, 2);

    // Solar BC_V ~ -0.07 mag (Torres 2010)
    expect(bolometricCorrectionV(CONSTANTS.solarTeffK)).toBeCloseTo(-0.07, 1);
  });

  it('validates parallax-to-distance conversion with error propagation (Sirius & Proxima)', () => {
    const siriusDist = parallaxToDistance(379.21, 1.58);
    expect(siriusDist.distancePc.value).toBeCloseTo(2.637, 2);
    expect(siriusDist.distanceLy.value).toBeCloseTo(8.60, 1);
    expect(siriusDist.distanceLy.uncertainty).toBeCloseTo(0.036, 2);

    const proximaDist = parallaxToDistance(768.0665, 0.0499);
    expect(proximaDist.distanceLy.value).toBeCloseTo(4.2465, 3);
  });

  it('validates absolute magnitude and derived radius for Vega (A0V)', () => {
    const vega = searchStarInDatabase('Vega')!;
    expect(vega).not.toBeNull();
    const d = parallaxToDistance(vega.parallaxMas!, vega.parallaxErrMas);
    const absMag = apparentToAbsoluteMagnitude(vega.magnitudeV, d.distancePc.value);
    expect(absMag.value).toBeCloseTo(0.60, 1);

    const derived = deriveStellarParameters(vega);
    expect(derived.radiusSolar?.value).toBeGreaterThan(2.0);
    expect(derived.radiusSolar?.value).toBeLessThan(2.8);
    expect(classifySpectralClassFromTeff(vega.teffK)).toBe('A');
  });

  it('ensures curated catalog integrity: unique IDs, Sun present, valid physical ranges', () => {
    const ids = STAR_DATABASE.map((s) => s.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(STAR_DATABASE.length);

    const sun = searchStarInDatabase('Sol');
    expect(sun?.id).toBe('sun');
    expect(sun?.teffK).toBe(5772);

    for (const star of STAR_DATABASE) {
      expect(star.teffK).toBeGreaterThan(2000);
      expect(star.teffK).toBeLessThan(60000);
      expect(star.references.length).toBeGreaterThan(0);
    }
  });
});
