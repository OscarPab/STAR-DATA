import React, { useState } from 'react';
import { SpectralClass, StarRecord } from '../../types';
import './HRDiagram.css';

interface HRDiagramProps {
  stars: StarRecord[];
  selectedStarId?: string;
  onSelectStar?: (star: StarRecord) => void;
}

const CLASS_COLORS: Record<SpectralClass, string> = {
  O: '#60a5fa',
  B: '#93c5fd',
  A: '#f8fafc',
  F: '#fef08a',
  G: '#facc15',
  K: '#fb923c',
  M: '#f87171',
  D: '#c084fc',
};

const HRDiagram: React.FC<HRDiagramProps> = ({ stars, selectedStarId, onSelectStar }) => {
  const [hovered, setHovered] = useState<StarRecord | null>(null);

  const plottable = stars.filter(
    (s) => s.teffK > 0 && typeof s.luminositySolar === 'number' && s.luminositySolar > 0
  );

  const width = 760;
  const height = 340;
  const pad = { top: 24, right: 26, bottom: 44, left: 66 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Classic inverted log(Teff) X-axis: 45,000 K (left) -> 2,300 K (right)
  const logTMax = Math.log10(45000);
  const logTMin = Math.log10(2300);
  // Log(L/L_sun) Y-axis: 10^-4 -> 10^6
  const logLMin = -4;
  const logLMax = 6;

  const xScale = (teff: number) => {
    const lt = Math.log10(Math.max(2300, Math.min(45000, teff)));
    return pad.left + ((logTMax - lt) / (logTMax - logTMin)) * plotW;
  };

  const yScale = (lum: number) => {
    const ll = Math.max(logLMin, Math.min(logLMax, Math.log10(lum)));
    return pad.top + plotH - ((ll - logLMin) / (logLMax - logLMin)) * plotH;
  };

  const tempTicks = [40000, 20000, 10000, 6000, 4000, 2500];
  const lumTicks = [-4, -2, 0, 2, 4, 6];

  return (
    <div className="hr-diagram-card">
      <div className="hr-header">
        <div>
          <h3>Diagrama de Hertzsprung–Russell (H-R)</h3>
          <p>
            Distribución física de {plottable.length} estrellas del catálogo (T_eff invertida vs. L/L☉).
            Haz clic en cualquier estrella para inspeccionarla.
          </p>
        </div>
        {hovered && (
          <div className="hr-hover-badge">
            <strong>{hovered.name}</strong> ({hovered.spectralType}) · {hovered.teffK.toLocaleString()} K ·{' '}
            {hovered.luminositySolar} L☉
          </div>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="hr-svg" role="img" aria-label="Diagrama Hertzsprung-Russell">
        {/* Horizontal luminosity grid */}
        {lumTicks.map((exp) => {
          const y = yScale(Math.pow(10, exp));
          return (
            <g key={exp}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} className="hr-grid" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" className="hr-tick">
                10^{exp}
              </text>
            </g>
          );
        })}

        {/* Vertical temperature grid */}
        {tempTicks.map((t) => {
          const x = xScale(t);
          return (
            <g key={t}>
              <line x1={x} y1={pad.top} x2={x} y2={height - pad.bottom} className="hr-grid" />
              <text x={x} y={height - pad.bottom + 16} textAnchor="middle" className="hr-tick">
                {t.toLocaleString()} K
              </text>
            </g>
          );
        })}

        {/* Region annotations */}
        <text x={xScale(9500)} y={yScale(1.8e5)} className="hr-region">Supergigantes</text>
        <text x={xScale(4300)} y={yScale(250)} className="hr-region">Gigantes</text>
        <text x={xScale(13500)} y={yScale(35)} className="hr-region">Secuencia Principal</text>
        <text x={xScale(18000)} y={yScale(0.005)} className="hr-region">Enanas Blancas</text>

        {/* Stars */}
        {plottable.map((star) => {
          const cx = xScale(star.teffK);
          const cy = yScale(star.luminositySolar!);
          const isSelected = star.id === selectedStarId;
          const isSun = star.id === 'sun';
          const r = isSelected ? 7.5 : isSun ? 6 : 4.6;

          return (
            <g
              key={star.id}
              className="hr-star-node"
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelectStar?.(star)}
            >
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={CLASS_COLORS[star.spectralClass]}
                stroke={isSelected ? '#38bdf8' : isSun ? '#ffffff' : '#0f172a'}
                strokeWidth={isSelected ? 2.5 : 1.2}
              />
              {(isSelected || isSun || hovered?.id === star.id) && (
                <text x={cx + 9} y={cy + 4} className="hr-star-label">
                  {star.name}
                </text>
              )}
            </g>
          );
        })}

        {/* Axis labels */}
        <text x={pad.left + plotW / 2} y={height - 6} textAnchor="middle" className="hr-axis-title">
          Temperatura Efectiva T_eff (K) — Escala logarítmica invertida
        </text>
        <text
          x={16}
          y={pad.top + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 16 ${pad.top + plotH / 2})`}
          className="hr-axis-title"
        >
          Luminosidad Bolométrica (L / L☉)
        </text>
      </svg>
    </div>
  );
};

export default HRDiagram;
