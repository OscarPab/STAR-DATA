import { BlackbodyFitResult, DerivedPhysicalParams, LineMeasurement, Spectrum, StarRecord } from '../types';

function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function exportStarReportJSON(
  star: StarRecord,
  derived?: DerivedPhysicalParams,
  blackbodyFit?: BlackbodyFitResult | null,
  lineMeasurements?: LineMeasurement[]
): void {
  const payload = {
    schema: 'StarSpectra-Analysis-v2.0',
    exportedAt: new Date().toISOString(),
    star,
    derivedParameters: derived,
    blackbodyFit: blackbodyFit
      ? {
          temperatureK: blackbodyFit.temperatureK,
          temperatureErrK: blackbodyFit.temperatureErrK,
          wienPeakNm: blackbodyFit.wienPeakNm,
          reducedChi2: blackbodyFit.reducedChi2,
          rSquared: blackbodyFit.rSquared,
        }
      : undefined,
    lineMeasurements: lineMeasurements?.map((m) => ({
      name: m.line.name,
      ion: m.line.ion,
      restWavelengthNm: m.restWavelengthNm,
      observedWavelengthNm: Number(m.observedWavelengthNm.toFixed(4)),
      radialVelocityKmS: Number(m.radialVelocityKmS.toFixed(2)),
      radialVelocityErrKmS: Number(m.radialVelocityErrKmS.toFixed(2)),
      equivalentWidthNm: Number(m.equivalentWidthNm.toFixed(4)),
      equivalentWidthErrNm: Number(m.equivalentWidthErrNm.toFixed(4)),
      fwhmNm: Number(m.fwhmNm.toFixed(3)),
    })),
  };

  triggerDownload(
    JSON.stringify(payload, null, 2),
    `starspectra-${star.id}.json`,
    'application/json;charset=utf-8'
  );
}

export function exportCatalogToCSV(stars: StarRecord[]): void {
  const headers = [
    'id',
    'name',
    'bayerName',
    'constellation',
    'spectralType',
    'spectralClass',
    'evolutionStage',
    'teffK',
    'teffErrK',
    'magnitudeV',
    'parallaxMas',
    'distanceLy',
    'massSolar',
    'radiusSolar',
    'luminositySolar',
    'logG',
    'metallicityFeH',
    'radialVelocityKmS',
    'ra',
    'dec',
    'source',
  ];

  const escape = (v: unknown) => {
    const s = v === undefined || v === null ? '' : String(v);
    return s.includes(',') || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const rows = stars.map((s) =>
    [
      s.id,
      s.name,
      s.bayerName,
      s.constellation,
      s.spectralType,
      s.spectralClass,
      s.evolutionStage,
      s.teffK,
      s.teffErrK,
      s.magnitudeV,
      s.parallaxMas,
      s.distanceLy,
      s.massSolar,
      s.radiusSolar,
      s.luminositySolar,
      s.logG,
      s.metallicityFeH,
      s.radialVelocityKmS,
      s.coordinates.rightAscension,
      s.coordinates.declination,
      s.source,
    ]
      .map(escape)
      .join(',')
  );

  triggerDownload(
    [headers.join(','), ...rows].join('\n'),
    `starspectra-catalog-${stars.length}-stars.csv`,
    'text/csv;charset=utf-8'
  );
}

export function exportSpectrumToCSV(spectrum: Spectrum): void {
  const header = spectrum.fluxErrors
    ? '# wavelength_nm,flux,flux_error\n'
    : '# wavelength_nm,flux\n';
  const rows = spectrum.wavelengthsNm.map((w, i) =>
    spectrum.fluxErrors
      ? `${w.toFixed(4)},${spectrum.fluxes[i].toExponential(6)},${spectrum.fluxErrors[i].toExponential(4)}`
      : `${w.toFixed(4)},${spectrum.fluxes[i].toExponential(6)}`
  );
  const safeName = spectrum.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  triggerDownload(header + rows.join('\n'), `spectrum-${safeName}.csv`, 'text/csv;charset=utf-8');
}
