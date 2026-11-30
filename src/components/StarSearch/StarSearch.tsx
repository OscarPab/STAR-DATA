import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Star,
  Thermometer,
  Gauge,
  MapPin,
  Zap,
  AlertCircle,
  Download,
  ExternalLink,
  Globe,
  Database,
  BookOpen,
} from 'lucide-react';
import './StarSearch.css';
import { StarRecord } from '../../types';
import { getAllStars, getDatabaseStats } from '../../utils/starDatabase';
import { deriveStellarParameters } from '../../physics';
import { exportStarReportJSON } from '../../utils/exportData';
import SpectrumAnalyzer from '../SpectrumAnalyzer/SpectrumAnalyzer';

interface StarSearchProps {
  starData: StarRecord | null;
  onSearch: (starName: string, forceLive?: boolean) => Promise<boolean>;
  loading: boolean;
  error: string | null;
}

function formatNum(value?: number, err?: number, unit = '', decimals = 2): string {
  if (value === undefined || !Number.isFinite(value)) return '—';
  const main =
    Math.abs(value) >= 1000
      ? Math.round(value).toLocaleString()
      : Math.abs(value) < 0.01 && value !== 0
      ? value.toExponential(2)
      : value.toFixed(decimals);
  const errStr =
    err !== undefined && Number.isFinite(err) && err > 0
      ? ` ± ${Math.abs(err) >= 100 ? Math.round(err).toLocaleString() : err.toFixed(decimals)}`
      : '';
  return `${main}${errStr}${unit ? ` ${unit}` : ''}`;
}

const StarSearch: React.FC<StarSearchProps> = ({ starData, onSearch, loading, error }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const allStars = useMemo(() => getAllStars(), []);
  const stats = useMemo(() => getDatabaseStats(), []);

  const popularStars = [
    { name: 'Sol', type: 'G2V', desc: 'Estándar IAU 2015' },
    { name: 'Sirius A', type: 'A1V', desc: 'Más brillante' },
    { name: 'Vega', type: 'A0Va', desc: 'Referencia fotométrica' },
    { name: 'Betelgeuse', type: 'M1-M2Ia', desc: 'Supergigante roja' },
    { name: 'TRAPPIST-1', type: 'M8V', desc: '7 exoplanetas (NASA)' },
    { name: "Barnard's Star", type: 'M4Ve', desc: 'v_r = -110.5 km/s' },
  ];

  const handleSubmit = async (e: React.FormEvent, forceLive = false) => {
    e.preventDefault();
    const cleaned = searchTerm.trim();
    if (!cleaned) return;

    const ok = await onSearch(cleaned, forceLive);
    if (ok) {
      setRecentSearches((prev) => [cleaned, ...prev.filter((s) => s.toLowerCase() !== cleaned.toLowerCase())].slice(0, 6));
    }
  };

  const handleStarClick = async (starName: string, forceLive = false) => {
    setSearchTerm(starName);
    const ok = await onSearch(starName, forceLive);
    if (ok) {
      setRecentSearches((prev) => [starName, ...prev.filter((s) => s.toLowerCase() !== starName.toLowerCase())].slice(0, 6));
    }
  };

  const derived = useMemo(() => (starData ? deriveStellarParameters(starData) : null), [starData]);

  return (
    <section className="star-search" id="search">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Explorador y Analizador Espectral</h2>
          <p className="section-subtitle">
            Consulta nuestro catálogo verificado de {stats.total} estrellas o busca cualquier estrella en vivo en NASA Exoplanet Archive y SIMBAD (CDS)
          </p>
        </div>

        {/* Search Section */}
        <div className="search-container">
          <div className="database-source-banner">
            <div className="database-badge">
              <Database size={16} />
              <span>Catálogo Local ({stats.total} estrellas) + APIs TAP en Vivo</span>
            </div>
            <div className="database-info">
              <Globe size={14} />
              <span>NASA Exoplanet Archive • SIMBAD (CDS) • NIST ASD</span>
            </div>
          </div>

          <form onSubmit={(e) => handleSubmit(e, false)} className="search-form">
            <div className="search-input-group" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', width: '100%' }}>
              <div style={{ position: 'relative', flex: '1 1 280px', minWidth: '240px', display: 'flex', alignItems: 'center' }}>
                <Search className="search-icon" style={{ position: 'absolute', left: '14px', pointerEvents: 'none' }} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Ej: Sol, Sirius A, TRAPPIST-1, HD 209458, Kepler-22..."
                  className="search-input"
                  style={{ width: '100%', paddingLeft: '42px', boxSizing: 'border-box' }}
                  list="star-suggestions"
                />
              </div>
              <datalist id="star-suggestions">
                {allStars.map((star) => (
                  <option key={star.id} value={star.name} />
                ))}
              </datalist>
              <button
                type="submit"
                className="search-button"
                disabled={loading || !searchTerm.trim()}
              >
                {loading ? (
                  <>
                    <div className="loading-spinner-small"></div>
                    Consultando...
                  </>
                ) : (
                  <>
                    <Zap size={18} />
                    Analizar Estrella
                  </>
                )}
              </button>
              <button
                type="button"
                className="search-button"
                style={{ background: 'linear-gradient(135deg, #0f766e, #0284c7)' }}
                disabled={loading || !searchTerm.trim()}
                onClick={(e) => handleSubmit(e, true)}
                title="Consultar directamente en NASA Exoplanet Archive TAP y SIMBAD TAP"
              >
                <Globe size={17} />
                Consultar NASA / SIMBAD
              </button>
            </div>

            <div className="search-hint">
              <AlertCircle size={16} />
              <span>
                Si una estrella no está en el catálogo local, StarSpectra consulta automáticamente en vivo a NASA Exoplanet Archive y SIMBAD (ej: <strong>HD 209458</strong>, <strong>Kepler-22</strong>, <strong>WASP-12</strong>).
              </span>
            </div>
          </form>

          {/* Popular Stars */}
          <div className="popular-stars">
            <h4>
              <Star size={18} />
              Estrellas de Referencia
            </h4>
            <div className="stars-grid">
              {popularStars.map((star) => (
                <button
                  key={star.name}
                  type="button"
                  className="star-button"
                  onClick={() => handleStarClick(star.name)}
                  disabled={loading}
                >
                  <div className="star-button-content">
                    <Star size={16} />
                    <div className="star-info">
                      <strong>{star.name}</strong>
                      <span>
                        {star.type} • {star.desc}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            <AlertCircle size={20} />
            <div>
              <strong>No se encontraron resultados</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Results Section */}
        {starData && derived && (
          <div className="results-container">
            <div className="star-header">
              <div className="star-title">
                <Star className="title-icon" />
                <div>
                  <h3>
                    {starData.name}
                    {starData.bayerName ? ` (${starData.bayerName})` : ''}
                  </h3>
                  <div className="star-metadata">
                    <span className="star-type">{starData.spectralType}</span>
                    <span className="data-source">
                      {starData.dataOrigin === 'local-curated' ? <Database size={14} /> : <Globe size={14} />}
                      {starData.source}
                    </span>
                    {starData.exoplanetCount !== undefined && starData.exoplanetCount > 0 && (
                      <span className="data-source" style={{ background: 'rgba(16, 185, 129, 0.16)', color: '#6ee7b7' }}>
                        {starData.exoplanetCount} exoplaneta(s)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="star-actions">
                <button
                  type="button"
                  className="action-button"
                  onClick={() => exportStarReportJSON(starData, derived)}
                >
                  <Download size={18} />
                  Exportar JSON
                </button>
                <Link to="/database" className="action-button">
                  <ExternalLink size={18} />
                  Catálogo & H-R
                </Link>
              </div>
            </div>

            {/* Comprehensive Physical Parameters Grid */}
            <div className="basic-info-grid">
              <div className="info-card">
                <div className="info-icon"><Thermometer size={20} /></div>
                <div className="info-content">
                  <label>Temperatura Efectiva (T_eff)</label>
                  <strong>{formatNum(starData.teffK, starData.teffErrK, 'K', 0)}</strong>
                </div>
              </div>

              <div className="info-card">
                <div className="info-icon"><Gauge size={20} /></div>
                <div className="info-content">
                  <label>Magnitud Aparente (m_V)</label>
                  <strong>
                    {starData.magnitudeV.toFixed(2)} mag
                    {derived.absoluteMagV ? ` (M_V: ${derived.absoluteMagV.value.toFixed(2)})` : ''}
                  </strong>
                </div>
              </div>

              <div className="info-card">
                <div className="info-icon"><MapPin size={20} /></div>
                <div className="info-content">
                  <label>Distancia (Paralaje)</label>
                  <strong>
                    {starData.id === 'sun'
                      ? '1.000 UA (0.0000158 ly)'
                      : formatNum(starData.distanceLy, starData.distanceErrLy, 'ly', 2)}
                  </strong>
                </div>
              </div>

              <div className="info-card">
                <div className="info-icon"><Star size={20} /></div>
                <div className="info-content">
                  <label>Masa / Radio</label>
                  <strong>
                    {formatNum(starData.massSolar, starData.massErrSolar, 'M☉', 2)} /{' '}
                    {formatNum(starData.radiusSolar ?? derived.radiusSolar?.value, starData.radiusErrSolar, 'R☉', 2)}
                  </strong>
                </div>
              </div>

              <div className="info-card">
                <div className="info-icon"><Zap size={20} /></div>
                <div className="info-content">
                  <label>Luminosidad Bolométrica</label>
                  <strong>
                    {formatNum(
                      starData.luminositySolar ?? derived.luminositySolar?.value,
                      starData.luminosityErrSolar,
                      'L☉',
                      2
                    )}
                  </strong>
                </div>
              </div>

              <div className="info-card">
                <div className="info-icon"><Gauge size={20} /></div>
                <div className="info-content">
                  <label>Gravedad Superficial (log g)</label>
                  <strong>
                    {formatNum(
                      starData.logG ?? derived.surfaceGravityLogG?.value,
                      starData.logGErr,
                      'dex',
                      2
                    )}
                  </strong>
                </div>
              </div>

              <div className="info-card">
                <div className="info-icon"><Database size={20} /></div>
                <div className="info-content">
                  <label>Metalicidad [Fe/H]</label>
                  <strong>
                    {starData.metallicityFeH !== undefined
                      ? `${starData.metallicityFeH >= 0 ? '+' : ''}${formatNum(starData.metallicityFeH, starData.metallicityErr, 'dex', 2)}`
                      : '—'}
                  </strong>
                </div>
              </div>

              <div className="info-card">
                <div className="info-icon"><Globe size={20} /></div>
                <div className="info-content">
                  <label>Velocidad Radial / Pico Wien</label>
                  <strong>
                    {starData.radialVelocityKmS !== undefined
                      ? `${starData.radialVelocityKmS >= 0 ? '+' : ''}${starData.radialVelocityKmS.toFixed(1)} km/s`
                      : '—'}{' '}
                    · {derived.wienPeakNm.toFixed(0)} nm
                  </strong>
                </div>
              </div>
            </div>

            {/* Interactive Scientific Spectrum Analyzer */}
            <SpectrumAnalyzer star={starData} />

            {/* Photospheric Species & Mass Fraction (when known) */}
            <div className="elements-section">
              <h4>Especies Fotosféricas Activas (380–720 nm)</h4>
              <div className="elements-grid">
                {starData.elements.map((element) => (
                  <div key={element} className="element-chip">
                    <div className="element-symbol">{element}</div>
                    <div className="element-name">{getElementName(element)}</div>
                  </div>
                ))}
              </div>

              {starData.massFraction && (
                <div className="composition-chart" style={{ marginTop: '1rem' }}>
                  <div className="composition-header">
                    <h5>
                      Fracción de Masa Fotosférica (X, Y, Z){' '}
                      {starData.massFraction.isEstimated ? '— Estimada desde [Fe/H]' : '— Medida'}
                    </h5>
                    <span className="data-source">Convención estándar: X + Y + Z = 100%</span>
                  </div>
                  <div className="composition-bars">
                    {[
                      { label: 'Hidrógeno (X)', value: starData.massFraction.X, color: '#00D4FF' },
                      { label: 'Helio (Y)', value: starData.massFraction.Y, color: '#9D4EDD' },
                      { label: 'Metales Z (A > 4)', value: starData.massFraction.Z, color: '#FF6B35' },
                    ].map((item) => (
                      <div key={item.label} className="composition-item">
                        <div className="element-label">
                          <span>{item.label}</span>
                          <span>{item.value.toFixed(2)}%</span>
                        </div>
                        <div className="percentage-bar">
                          <div
                            className="bar-fill"
                            style={{ width: `${Math.min(100, item.value)}%`, background: item.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Description & Citations */}
            <div className="description-section">
              <h4>Notas Astrofísicas y Referencias Bibliográficas</h4>
              <p>{starData.description}</p>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                <strong>Coordenadas J2000:</strong> RA {starData.coordinates.rightAscension} · Dec {starData.coordinates.declination}
                {starData.ageGyr ? ` · Edad estimada: ${starData.ageGyr} Gyr` : ''}
              </p>

              {starData.references.length > 0 && (
                <div className="apis-used" style={{ marginTop: '0.75rem' }}>
                  <strong>Referencias:</strong>
                  <div className="apis-list">
                    {starData.references.map((ref) => (
                      <span key={ref} className="api-tag">
                        <BookOpen size={12} />
                        {ref}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Recent Searches */}
        {recentSearches.length > 0 && (
          <div className="recent-searches">
            <h4>
              <Search size={18} />
              Búsquedas Recientes Verificadas
            </h4>
            <div className="recent-list">
              {recentSearches.map((search) => (
                <button
                  key={search}
                  type="button"
                  className="recent-item"
                  onClick={() => handleStarClick(search)}
                >
                  <Star size={14} />
                  {search}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

function getElementName(symbol: string): string {
  const elements: Record<string, string> = {
    H: 'Hidrógeno',
    He: 'Helio',
    C: 'Carbono / CH',
    O: 'Oxígeno',
    Fe: 'Hierro',
    Ca: 'Calcio',
    Mg: 'Magnesio',
    Si: 'Silicio',
    Na: 'Sodio',
    Ti: 'Titanio',
    TiO: 'Óxido de Titanio',
  };
  return elements[symbol] || symbol;
}

export default StarSearch;
