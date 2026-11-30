import { writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { describe, expect, it } from 'vitest';
import {
  CONSTANTS,
  deriveStellarParameters,
  fitBlackbodyTemperature,
  getActiveLinesForTemperature,
  measureSpectralLine,
  normalizeContinuum,
  parseFits1DSpectrum,
  planckRadianceNm,
  robustRadialVelocity,
  synthesizeStellarSpectrum,
} from '../src/physics';
import { searchStarInDatabase } from '../src/utils/starDatabase';

function buildSyntheticFitsBuffer(naxis1: number): ArrayBuffer {
  const headerBlock = new Uint8Array(2880).fill(32);
  const cards = [
    'SIMPLE  =                    T / Standard FITS',
    'BITPIX  =                  -32 / IEEE 32-bit float',
    'NAXIS   =                    1 / 1D spectrum',
    `NAXIS1  =               ${String(naxis1).padStart(6, ' ')} / number of pixels`,
    'CRVAL1  =               3800.0 / start wavelength in Angstrom',
    `CDELT1  =               ${(3400 / naxis1).toFixed(4)} / step in Angstrom`,
    'CRPIX1  =                  1.0 / reference pixel',
    "OBJECT  = 'Benchmark Star'     / target name",
    'END',
  ];
  const encoder = new TextEncoder();
  cards.forEach((card, idx) => {
    headerBlock.set(encoder.encode(card.padEnd(80, ' ')), idx * 80);
  });

  const dataBlock = new ArrayBuffer(naxis1 * 4);
  const dv = new DataView(dataBlock);
  for (let i = 0; i < naxis1; i++) {
    dv.setFloat32(i * 4, 0.8 + 0.2 * Math.sin(i / 50), false);
  }
  const combined = new Uint8Array(2880 + naxis1 * 4);
  combined.set(headerBlock, 0);
  combined.set(new Uint8Array(dataBlock), 2880);
  return combined.buffer;
}

describe('Reproducible Quantitative Benchmarks (Astronomy and Computing)', () => {
  it('measures Teff recovery, Doppler accuracy, reference stars, and runtime latencies', () => {
    // 1. Blackbody Teff recovery across SNR levels
    const temps = [3200, 4300, 5772, 6550, 8600, 10000, 15000, 25000];
    const snrLevels = [Infinity, 100, 50, 20];
    const wavelengths = Array.from({ length: 200 }, (_, i) => 380 + (340 * i) / 199);

    const blackbodyBench: Array<{
      snr: string;
      meanRelErrPct: number;
      maxRelErrPct: number;
      meanR2: number;
    }> = [];

    for (const snr of snrLevels) {
      let sumRel = 0;
      let maxRel = 0;
      let sumR2 = 0;
      let seed = 12345;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };

      for (const T of temps) {
        const clean = wavelengths.map((w) => planckRadianceNm(w, T));
        const maxF = Math.max(...clean);
        const noisy = clean.map((f) => {
          if (!Number.isFinite(snr)) return f;
          const u1 = Math.max(1e-12, rand());
          const u2 = rand();
          const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
          return Math.max(1e-12, f + z * (maxF / snr));
        });
        const fit = fitBlackbodyTemperature(wavelengths, noisy);
        const rel = (Math.abs(fit.temperatureK - T) / T) * 100;
        sumRel += rel;
        if (rel > maxRel) maxRel = rel;
        sumR2 += fit.rSquared;
      }

      blackbodyBench.push({
        snr: Number.isFinite(snr) ? String(snr) : 'noiseless',
        meanRelErrPct: Number((sumRel / temps.length).toFixed(3)),
        maxRelErrPct: Number((maxRel).toFixed(3)),
        meanR2: Number((sumR2 / temps.length).toFixed(4)),
      });
    }

    // 2. Doppler RV recovery across velocities (Solar-type G2V at R=3500)
    const testRVs = [-200, -110.5, -50, 0, 54.3, 150, 250];
    const dopplerBench = testRVs.map((trueRV) => {
      const spec = synthesizeStellarSpectrum(5772, {
        minWavelengthNm: 380,
        maxWavelengthNm: 720,
        points: 2000,
        resolutionR: 3500,
        radialVelocityKmS: trueRV,
        noiseLevel: 0.01,
        seed: 77,
      });
      const { normalizedFluxes } = normalizeContinuum(spec.wavelengthsNm, spec.fluxes, 18);
      const active = getActiveLinesForTemperature(5772, 380, 720);
      const meas = active
        .map((l) => measureSpectralLine(spec.wavelengthsNm, normalizedFluxes, l, 3.5))
        .filter((m): m is NonNullable<typeof m> => m !== null);
      const combined = robustRadialVelocity(meas);
      const measuredRV = combined?.rv ?? NaN;
      return {
        trueRV,
        measuredRV: Number(measuredRV.toFixed(2)),
        errKmS: Number((combined?.err ?? NaN).toFixed(2)),
        residualKmS: Number((measuredRV - trueRV).toFixed(2)),
        linesUsed: combined?.count ?? 0,
        linesRejected: combined?.rejected ?? 0,
      };
    });

    // 3. Reference stars parameter validation
    const refNames = ['Sol', 'Sirius A', 'Vega', 'Rigil Kentaurus A', 'Procyon A', 'Arcturus', 'Proxima Centauri'];
    const starValidation = refNames.map((name) => {
      const s = searchStarInDatabase(name)!;
      const d = deriveStellarParameters(s);
      return {
        name: s.name,
        spectralType: s.spectralType,
        teffK: s.teffK,
        pubDistanceLy: s.distanceLy,
        calcDistanceLy: Number((d.distanceLy?.value ?? s.distanceLy).toFixed(3)),
        pubRadiusSolar: s.radiusSolar,
        calcRadiusSolar: d.radiusSolar ? Number(d.radiusSolar.value.toFixed(3)) : null,
        pubLogG: s.logG,
        calcLogG: d.surfaceGravityLogG ? Number(d.surfaceGravityLogG.value.toFixed(2)) : null,
      };
    });

    // 4. Runtime performance latencies (ms)
    const timeOp = (fn: () => void, runs = 50): number => {
      // Warmup
      for (let i = 0; i < 5; i++) fn();
      const t0 = performance.now();
      for (let i = 0; i < runs; i++) fn();
      return Number(((performance.now() - t0) / runs).toFixed(3));
    };

    const spec1200 = synthesizeStellarSpectrum(5772, { points: 1200, resolutionR: 1800 });
    const { continuum, normalizedFluxes } = normalizeContinuum(spec1200.wavelengthsNm, spec1200.fluxes, 16);
    const activeSun = getActiveLinesForTemperature(5772, 380, 720);
    const fits4096 = buildSyntheticFitsBuffer(4096);
    const fits16384 = buildSyntheticFitsBuffer(16384);

    const timingsMs = {
      synthesize_1200px_R1800: timeOp(() => synthesizeStellarSpectrum(5772, { points: 1200, resolutionR: 1800 }), 40),
      normalizeContinuum_1200px: timeOp(() => normalizeContinuum(spec1200.wavelengthsNm, spec1200.fluxes, 16), 100),
      fitBlackbody_1200px: timeOp(() => fitBlackbodyTemperature(spec1200.wavelengthsNm, continuum), 30),
      measureAllLines_1200px: timeOp(() => {
        const ms = activeSun
          .map((l) => measureSpectralLine(spec1200.wavelengthsNm, normalizedFluxes, l, 3.5))
          .filter((m): m is NonNullable<typeof m> => m !== null);
        robustRadialVelocity(ms);
      }, 60),
      parseFits1D_4096px: timeOp(() => parseFits1DSpectrum(fits4096, 'bench4k.fits'), 100),
      parseFits1D_16384px: timeOp(() => parseFits1DSpectrum(fits16384, 'bench16k.fits'), 50),
    };

    const output = {
      generatedAt: new Date().toISOString(),
      nodeVersion: process.version,
      solarTeffK: CONSTANTS.solarTeffK,
      blackbodyBench,
      dopplerBench,
      starValidation,
      timingsMs,
    };

    writeFileSync('benchmarks/results.json', JSON.stringify(output, null, 2), 'utf8');
    console.log(JSON.stringify(output, null, 2));

    expect(blackbodyBench[0].meanRelErrPct).toBeLessThan(0.5);
    expect(timingsMs.parseFits1D_4096px).toBeLessThan(50);
  });
});
