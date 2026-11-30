import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ATOMIC_LINES,
  fitBlackbodyTemperature,
  getActiveLinesForTemperature,
  measureSpectralLine,
  normalizeContinuum,
  parseTabularSpectrum,
  robustRadialVelocity,
} from '../src/physics';

interface RealTarget {
  file: string;
  name: string;
  spectralType: string;
  refTeffK: number;
  refRvKmS: number;
  refFeH: number;
  calspecId: string;
}

/** Standard IAU/Morton (2000) vacuum-to-air conversion (wavelength in nm). */
function vacuumToAirNm(vacNm: number): number {
  const vacAng = vacNm * 10;
  const s2 = 1 / (vacAng * vacAng);
  const n = 1 + 2.735182e-4 + 131.4182 * s2 + 2.76249e8 * s2 * s2;
  return vacNm / n;
}

const REAL_TARGETS: RealTarget[] = [
  {
    file: 'vega_hst_stis.csv',
    name: 'Vega (α Lyr)',
    spectralType: 'A0Va',
    refTeffK: 9602,
    refRvKmS: -20.6,
    refFeH: -0.5,
    calspecId: 'alpha_lyr_stis_012',
  },
  {
    file: 'sirius_hst_stis.csv',
    name: 'Sirius A (α CMa)',
    spectralType: 'A1V',
    refTeffK: 9940,
    refRvKmS: -5.5,
    refFeH: 0.5,
    calspecId: 'sirius_stis_005',
  },
  {
    file: 'sun_reference_stis_002.csv'.replace('sun_reference_stis_002.csv', 'sun_hst_stis.csv'),
    name: 'Sun (Solar Ref.)',
    spectralType: 'G2V',
    refTeffK: 5772,
    refRvKmS: 0.0,
    refFeH: 0.0,
    calspecId: 'sun_reference_stis_002',
  },
  {
    file: '18sco_hst_stis.csv',
    name: '18 Scorpii (HD 146233)',
    spectralType: 'G2Va',
    refTeffK: 5817,
    refRvKmS: 11.8,
    refFeH: 0.04,
    calspecId: '18sco_stis_006',
  },
  {
    file: 'bd17d4708_hst_stis.csv',
    name: 'BD+17°4708',
    spectralType: 'sdF8',
    refTeffK: 6141,
    refRvKmS: -291.0,
    refFeH: -1.6,
    calspecId: 'bd_17d4708_stisnic_007',
  },
];

describe('Case Study: Five Real HST/STIS CALSPEC Observational Spectra', () => {
  it('fits Planck continua and measures Balmer/metal lines on real Hubble spectra', () => {
    const dir = path.resolve('benchmarks/real_spectra');
    const results = REAL_TARGETS.map((target) => {
      const content = fs.readFileSync(path.join(dir, target.file), 'utf8');
      const rawSpec = parseTabularSpectrum(content, target.file);
      // HST/STIS CALSPEC wavelengths are in vacuum; convert to standard air wavelengths
      const airWavelengths = rawSpec.wavelengthsNm.map(vacuumToAirNm);

      // Fit Planck over 405–720 nm to avoid the Balmer jump (<400 nm)
      const fitW: number[] = [];
      const fitF: number[] = [];
      for (let i = 0; i < airWavelengths.length; i++) {
        if (airWavelengths[i] >= 405 && airWavelengths[i] <= 720) {
          fitW.push(airWavelengths[i]);
          fitF.push(rawSpec.fluxes[i]);
        }
      }

      const { continuum } = normalizeContinuum(fitW, fitF, 14);
      const bb = fitBlackbodyTemperature(fitW, continuum);

      const { normalizedFluxes } = normalizeContinuum(airWavelengths, rawSpec.fluxes, 16);
      const active = getActiveLinesForTemperature(target.refTeffK, 380, 720);
      const measurements = active
        .map((l) => measureSpectralLine(airWavelengths, normalizedFluxes, l, 3.8, 1.0))
        .filter((m): m is NonNullable<typeof m> => m !== null);

      const hAlpha = measurements.find((m) => m.line.name === 'Hα');
      const hBeta = measurements.find((m) => m.line.name === 'Hβ');
      const rv = robustRadialVelocity(measurements);
      const relErrPct = ((bb.temperatureK - target.refTeffK) / target.refTeffK) * 100;

      return {
        name: target.name,
        spectralType: target.spectralType,
        calspecId: target.calspecId,
        points: airWavelengths.length,
        refTeffK: target.refTeffK,
        fittedTeffK: Math.round(bb.temperatureK),
        fittedTeffErrK: Math.round(bb.temperatureErrK),
        relErrPct: Number(relErrPct.toFixed(1)),
        rSquared: Number(bb.rSquared.toFixed(4)),
        wienPeakNm: Number(bb.wienPeakNm.toFixed(1)),
        hAlphaEwNm: hAlpha ? Number(hAlpha.equivalentWidthNm.toFixed(3)) : null,
        hBetaEwNm: hBeta ? Number(hBeta.equivalentWidthNm.toFixed(3)) : null,
        detectedLines: measurements.length,
        refRvKmS: target.refRvKmS,
        measuredRvKmS: rv ? Number(rv.rv.toFixed(1)) : null,
      };
    });

    fs.writeFileSync(
      path.resolve('benchmarks/real_spectra_results.json'),
      JSON.stringify({ generatedAt: new Date().toISOString(), source: 'STScI CALSPEC (Bohlin et al. 2014)', results }, null, 2),
      'utf8'
    );
    console.log(JSON.stringify(results, null, 2));

    expect(results.length).toBe(5);
    for (const r of results) {
      expect(r.fittedTeffK).toBeGreaterThan(4500);
      expect(r.detectedLines).toBeGreaterThan(4);
    }
  });
});
