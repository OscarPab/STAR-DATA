import React, { useMemo, useRef, useState } from 'react';
import { Upload, Download, Activity, RotateCcw, FileText } from 'lucide-react';
import { LineMeasurement, Spectrum, StarRecord } from '../../types';
import {
  ATOMIC_LINES,
  fitBlackbodyTemperature,
  getActiveLinesForTemperature,
  measureSpectralLine,
  normalizeContinuum,
  parseFits1DSpectrum,
  parseTabularSpectrum,
  robustRadialVelocity,
  synthesizeStellarSpectrum,
} from '../../physics';
import { exportSpectrumToCSV, exportStarReportJSON } from '../../utils/exportData';
import { deriveStellarParameters } from '../../physics/stellarParams';
import InfoTooltip from '../InfoTooltip/InfoTooltip';
import './SpectrumAnalyzer.css';

interface SpectrumAnalyzerProps {
  star: StarRecord;
}

const SpectrumAnalyzer: React.FC<SpectrumAnalyzerProps> = ({ star }) => {
  const [uploadedSpectrum, setUploadedSpectrum] = useState<Spectrum | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [normalizedView, setNormalizedView] = useState(false);
  const [showBlackbody, setShowBlackbody] = useState(true);
  const [simRadialVelocity, setSimRadialVelocity] = useState<number>(
    Math.round(star.radialVelocityKmS ?? 0)
  );
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync radial velocity slider when selected star changes
  React.useEffect(() => {
    setUploadedSpectrum(null);
    setUploadError(null);
    setSimRadialVelocity(Math.round(star.radialVelocityKmS ?? 0));
  }, [star.id, star.radialVelocityKmS]);

  const activeSpectrum: Spectrum = useMemo(() => {
    if (uploadedSpectrum) return uploadedSpectrum;
    return synthesizeStellarSpectrum(star.teffK, {
      minWavelengthNm: 380,
      maxWavelengthNm: 720,
      points: 900,
      resolutionR: 1800,
      radialVelocityKmS: simRadialVelocity,
      metallicityFeH: star.metallicityFeH ?? 0,
      name: star.name,
    });
  }, [uploadedSpectrum, star.teffK, star.metallicityFeH, star.name, simRadialVelocity]);

  const { continuum, normalizedFluxes } = useMemo(
    () => normalizeContinuum(activeSpectrum.wavelengthsNm, activeSpectrum.fluxes, 16),
    [activeSpectrum]
  );

  // Fit blackbody to upper pseudo-continuum (reduces bias from deep absorption lines)
  const blackbodyFit = useMemo(() => {
    try {
      return fitBlackbodyTemperature(activeSpectrum.wavelengthsNm, continuum);
    } catch {
      return null;
    }
  }, [activeSpectrum.wavelengthsNm, continuum]);

  const effectiveTempForLines = uploadedSpectrum
    ? blackbodyFit?.temperatureK ?? 5772
    : star.teffK;

  const minW = activeSpectrum.wavelengthsNm[0];
  const maxW = activeSpectrum.wavelengthsNm[activeSpectrum.wavelengthsNm.length - 1];

  const candidateLines = useMemo(() => {
    const active = getActiveLinesForTemperature(effectiveTempForLines, minW, maxW);
    return active.length > 0
      ? active
      : ATOMIC_LINES.filter((l) => l.wavelengthNm >= minW && l.wavelengthNm <= maxW).slice(0, 8);
  }, [effectiveTempForLines, minW, maxW]);

  const lineMeasurements: LineMeasurement[] = useMemo(() => {
    const results: LineMeasurement[] = [];
    for (const line of candidateLines) {
      const m = measureSpectralLine(
        activeSpectrum.wavelengthsNm,
        normalizedFluxes,
        line,
        3.8
      );
      if (m) results.push(m);
    }
    return results.sort((a, b) => b.equivalentWidthNm - a.equivalentWidthNm);
  }, [activeSpectrum.wavelengthsNm, normalizedFluxes, candidateLines]);

  const meanMeasuredRV = useMemo(
    () => robustRadialVelocity(lineMeasurements),
    [lineMeasurements]
  );

  const displayedFluxes = normalizedView ? normalizedFluxes : activeSpectrum.fluxes;
  const maxY = useMemo(() => {
    const rawMax = Math.max(
      ...displayedFluxes,
      !normalizedView && showBlackbody && blackbodyFit ? Math.max(...blackbodyFit.fittedFluxes) : 0,
      1
    );
    return rawMax * 1.06;
  }, [displayedFluxes, normalizedView, showBlackbody, blackbodyFit]);

  const width = 920;
  const height = 280;
  const pad = { top: 24, right: 20, bottom: 38, left: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xScale = (w: number) => pad.left + ((w - minW) / (maxW - minW || 1)) * plotW;
  const yScale = (f: number) => pad.top + plotH - (Math.max(0, f) / (maxY || 1)) * plotH;

  const buildPath = (ys: number[]) => {
    const step = Math.max(1, Math.floor(ys.length / 700));
    let d = '';
    for (let i = 0; i < ys.length; i += step) {
      const x = xScale(activeSpectrum.wavelengthsNm[i]);
      const y = yScale(ys[i]);
      d += `${d ? ' L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d;
  };

  const processFile = async (file: File) => {
    setUploadError(null);
    try {
      const lower = file.name.toLowerCase();
      let parsed: Spectrum;
      if (lower.endsWith('.fits') || lower.endsWith('.fit') || lower.endsWith('.fts')) {
        const buffer = await file.arrayBuffer();
        parsed = parseFits1DSpectrum(buffer, file.name);
      } else {
        const text = await file.text();
        parsed = parseTabularSpectrum(text, file.name);
      }
      setUploadedSpectrum(parsed);
    } catch (err: any) {
      setUploadError(err.message || 'No se pudo leer el archivo espectral.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await processFile(file);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processFile(file);
  };

  const handleDownloadSampleCSV = () => {
    const sample = synthesizeStellarSpectrum(6100, {
      minWavelengthNm: 380,
      maxWavelengthNm: 720,
      points: 600,
      resolutionR: 2200,
      radialVelocityKmS: 45,
      noiseLevel: 0.008,
      seed: 101,
      name: 'ejemplo-estrella-F8V',
    });
    exportSpectrumToCSV(sample);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    if (relX < pad.left || relX > width - pad.right) {
      setHoverIdx(null);
      return;
    }
    const targetW = minW + ((relX - pad.left) / plotW) * (maxW - minW);
    // Binary search nearest wavelength
    let lo = 0;
    let hi = activeSpectrum.wavelengthsNm.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (activeSpectrum.wavelengthsNm[mid] < targetW) lo = mid + 1;
      else hi = mid;
    }
    setHoverIdx(lo);
  };

  const xTicks = useMemo(() => {
    const count = 7;
    return Array.from({ length: count }, (_, i) => minW + ((maxW - minW) * i) / (count - 1));
  }, [minW, maxW]);

  const derived = useMemo(() => deriveStellarParameters(star), [star]);

  return (
    <div className="spectrum-analyzer" id="subir-espectro">
      <div className="analyzer-header">
        <div>
          <h4>
            <Activity size={18} />
            Analizador Espectral — {activeSpectrum.name}
          </h4>
          <p className="analyzer-subtitle">
            {uploadedSpectrum
              ? `Espectro cargado: ${uploadedSpectrum.source} (${uploadedSpectrum.wavelengthsNm.length} puntos)`
              : `Modelo físico Planck + perfiles Voigt (R = ${activeSpectrum.resolutionR}, líneas NIST ASD)`}
          </p>
        </div>

        <div className="analyzer-toolbar">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.tsv,.txt,.dat,.fits,.fit,.fts"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="tool-btn primary"
            onClick={() => fileInputRef.current?.click()}
            title="Cargar espectro real en formato CSV, TSV, ASCII o FITS 1D"
          >
            <Upload size={15} />
            Cargar Espectro (CSV/FITS)
          </button>
          {uploadedSpectrum && (
            <button
              type="button"
              className="tool-btn"
              onClick={() => setUploadedSpectrum(null)}
            >
              <RotateCcw size={15} />
              Volver a {star.name}
            </button>
          )}
          <button
            type="button"
            className="tool-btn"
            onClick={() => exportSpectrumToCSV(activeSpectrum)}
          >
            <Download size={15} />
            CSV Espectro
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={() => exportStarReportJSON(star, derived, blackbodyFit, lineMeasurements)}
          >
            <FileText size={15} />
            Reporte JSON
          </button>
        </div>
      </div>

      {uploadError && <div className="analyzer-error">{uploadError}</div>}

      {/* Prominent Drag & Drop Upload Zone */}
      <div
        className={`upload-dropzone ${isDragging ? 'dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
        }}
        aria-label="Subir archivo de espectro en formato CSV, TSV, TXT o FITS 1D"
      >
        <div className="dropzone-left">
          <div className="dropzone-icon"><Upload size={20} /></div>
          <div>
            <strong>¿Tienes tu propio espectro? Arrastra tu archivo aquí o haz clic para subirlo</strong>
            <p>Admite <code>.csv</code>, <code>.tsv</code>, <code>.txt</code>, <code>.dat</code> (nm o Å) y <code>.fits</code> 1D — se procesa 100% en tu navegador.</p>
          </div>
        </div>
        <button
          type="button"
          className="tool-btn"
          onClick={(e) => {
            e.stopPropagation();
            handleDownloadSampleCSV();
          }}
        >
          <Download size={14} />
          Descargar CSV de prueba
        </button>
      </div>

      {/* Controls */}
      <div className="analyzer-controls">
        <label className="toggle-control">
          <input
            type="checkbox"
            checked={normalizedView}
            onChange={(e) => setNormalizedView(e.target.checked)}
          />
          <span>Normalizar al continuo (F/F_c)</span>
        </label>

        {!normalizedView && (
          <label className="toggle-control">
            <input
              type="checkbox"
              checked={showBlackbody}
              onChange={(e) => setShowBlackbody(e.target.checked)}
            />
            <span>Superponer ajuste de Planck</span>
          </label>
        )}

        {!uploadedSpectrum && (
          <div className="rv-control">
            <label htmlFor="rv-slider">
              Velocidad radial v_r: <strong>{simRadialVelocity > 0 ? `+${simRadialVelocity}` : simRadialVelocity} km/s</strong>
            </label>
            <input
              id="rv-slider"
              type="range"
              min={-300}
              max={300}
              step={5}
              value={simRadialVelocity}
              onChange={(e) => setSimRadialVelocity(Number(e.target.value))}
            />
          </div>
        )}
      </div>

      {/* Fit Summary Metrics */}
      {blackbodyFit && (
        <div className="fit-metrics-grid">
          <div className="fit-metric">
            <span>
              T_eff (Ajuste Planck)
              <InfoTooltip
                title="Ajuste de Cuerpo Negro"
                explanation="Temperatura efectiva calculada ajustando la curva teórica de Planck al continuo del espectro actual."
              />
            </span>
            <strong>
              {Math.round(blackbodyFit.temperatureK).toLocaleString()} ±{' '}
              {Math.round(blackbodyFit.temperatureErrK).toLocaleString()} K
            </strong>
          </div>
          <div className="fit-metric">
            <span>
              Pico de Wien (λ_max)
              <InfoTooltip
                title="Ley de Wien"
                explanation="Longitud de onda donde la estrella emite su máxima intensidad de luz. A menor λ_max, más caliente y azulada es la estrella."
              />
            </span>
            <strong>{blackbodyFit.wienPeakNm.toFixed(1)} nm</strong>
          </div>
          <div className="fit-metric">
            <span>
              Bondad de ajuste (R²)
              <InfoTooltip
                title="Coeficiente R²"
                explanation="Mide qué tan bien coincide el modelo de cuerpo negro con el continuo observado (1.0000 = ajuste perfecto)."
              />
            </span>
            <strong>{blackbodyFit.rSquared.toFixed(4)}</strong>
          </div>
          <div className="fit-metric">
            <span>
              v_r medida (Doppler)
              <InfoTooltip
                title="Velocidad Radial Medida"
                explanation="Velocidad deducida midiendo el desplazamiento de las líneas de absorción respecto a sus longitudes de onda de laboratorio (NIST)."
              />
            </span>
            <strong>
              {meanMeasuredRV
                ? `${meanMeasuredRV.rv >= 0 ? '+' : ''}${meanMeasuredRV.rv.toFixed(1)} ± ${meanMeasuredRV.err.toFixed(1)} km/s`
                : '—'}
            </strong>
          </div>
        </div>
      )}

      {/* Interactive SVG Plot */}
      <div className="spectrum-svg-wrapper">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="spectrum-svg"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIdx(null)}
          role="img"
          aria-label={`Espectro óptico de ${activeSpectrum.name}`}
        >
          <defs>
            <linearGradient id="opticalBar" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#5b21b6" />
              <stop offset="22%" stopColor="#2563eb" />
              <stop offset="45%" stopColor="#06b6d4" />
              <stop offset="62%" stopColor="#22c55e" />
              <stop offset="78%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const yVal = maxY * frac;
            const y = yScale(yVal);
            return (
              <g key={frac}>
                <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} className="grid-stroke" />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" className="axis-label">
                  {yVal.toFixed(2)}
                </text>
              </g>
            );
          })}

          {xTicks.map((w, i) => {
            const x = xScale(w);
            return (
              <g key={i}>
                <line x1={x} y1={pad.top} x2={x} y2={height - pad.bottom} className="grid-stroke" />
                <text x={x} y={height - pad.bottom + 16} textAnchor="middle" className="axis-label">
                  {Math.round(w)}
                </text>
              </g>
            );
          })}

          {/* Visible rainbow reference bar */}
          <rect
            x={pad.left}
            y={height - pad.bottom + 2}
            width={plotW}
            height={3}
            fill="url(#opticalBar)"
            opacity={0.75}
          />

          {/* Atomic line vertical markers (staggered to avoid overlapping labels) */}
          {(() => {
            const sortedMarkers = [...lineMeasurements]
              .slice(0, 8)
              .sort((a, b) => a.observedWavelengthNm - b.observedWavelengthNm);
            let lastLabelX = -100;
            let row = 0;
            return sortedMarkers.map((m) => {
              const x = xScale(m.observedWavelengthNm);
              if (x - lastLabelX < 54) {
                row = row === 0 ? 1 : 0;
              } else {
                row = 0;
              }
              lastLabelX = x;
              const labelY = row === 0 ? pad.top - 8 : pad.top + 11;
              return (
                <g key={`${m.line.name}-${m.restWavelengthNm}`}>
                  <line
                    x1={x}
                    y1={pad.top}
                    x2={x}
                    y2={height - pad.bottom}
                    className="line-marker"
                  />
                  <text x={x} y={labelY} textAnchor="middle" className="line-marker-label">
                    {m.line.name}
                  </text>
                </g>
              );
            });
          })()}

          {/* Blackbody continuum fit curve */}
          {!normalizedView && showBlackbody && blackbodyFit && (
            <path
              d={buildPath(blackbodyFit.fittedFluxes)}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.6"
              strokeDasharray="6 4"
            />
          )}

          {/* Main spectrum curve */}
          <path
            d={buildPath(displayedFluxes)}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.8"
          />

          {/* Interactive hover crosshair */}
          {hoverIdx !== null && (
            <g>
              <line
                x1={xScale(activeSpectrum.wavelengthsNm[hoverIdx])}
                y1={pad.top}
                x2={xScale(activeSpectrum.wavelengthsNm[hoverIdx])}
                y2={height - pad.bottom}
                stroke="#f8fafc"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle
                cx={xScale(activeSpectrum.wavelengthsNm[hoverIdx])}
                cy={yScale(displayedFluxes[hoverIdx])}
                r={4}
                fill="#38bdf8"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
            </g>
          )}

          {/* Axis titles */}
          <text x={pad.left + plotW / 2} y={height - 4} textAnchor="middle" className="axis-title">
            Longitud de onda λ (nm)
          </text>
          <text
            x={14}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90 14 ${pad.top + plotH / 2})`}
            className="axis-title"
          >
            {normalizedView ? 'Flujo normalizado (F / F_c)' : 'Flujo relativo (F_λ)'}
          </text>
        </svg>

        {hoverIdx !== null && (
          <div className="spectrum-tooltip">
            λ = <strong>{activeSpectrum.wavelengthsNm[hoverIdx].toFixed(2)} nm</strong> ·{' '}
            {normalizedView ? 'F/F_c' : 'Flujo'} ={' '}
            <strong>{displayedFluxes[hoverIdx].toFixed(4)}</strong>
          </div>
        )}
      </div>

      {/* Measured Absorption Lines Table */}
      <div className="lines-table-section">
        <h5>Medición de Líneas Espectrales (NIST ASD)</h5>
        {lineMeasurements.length > 0 ? (
          <div className="lines-table-wrap">
            <table className="lines-table">
              <thead>
                <tr>
                  <th>Línea</th>
                  <th>Especie</th>
                  <th>λ₀ aire (nm)</th>
                  <th>λ_obs (nm)</th>
                  <th>EW (nm)</th>
                  <th>FWHM (nm)</th>
                  <th>v_r (km/s)</th>
                </tr>
              </thead>
              <tbody>
                {lineMeasurements.slice(0, 10).map((m) => (
                  <tr key={`${m.line.name}-${m.restWavelengthNm}`}>
                    <td><strong>{m.line.name}</strong></td>
                    <td>{m.line.ion}</td>
                    <td>{m.restWavelengthNm.toFixed(3)}</td>
                    <td>{m.observedWavelengthNm.toFixed(3)}</td>
                    <td>
                      {m.equivalentWidthNm.toFixed(3)} ± {m.equivalentWidthErrNm.toFixed(3)}
                    </td>
                    <td>{m.fwhmNm.toFixed(2)}</td>
                    <td>
                      {m.radialVelocityKmS >= 0 ? '+' : ''}
                      {m.radialVelocityKmS.toFixed(1)} ± {m.radialVelocityErrKmS.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="no-lines-msg">
            No se detectaron líneas de absorción con profundidad &gt; 3% en el rango espectral actual.
          </p>
        )}
      </div>
    </div>
  );
};

export default SpectrumAnalyzer;
