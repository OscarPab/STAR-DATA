import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Sparkles,
  X,
  HelpCircle,
} from 'lucide-react';
import './StarSearch.css';
import { SpectralClass, StarRecord } from '../../types';
import { getAllStars, getDatabaseStats } from '../../utils/starDatabase';
import { deriveStellarParameters } from '../../physics';
import { exportStarReportJSON } from '../../utils/exportData';
import SpectrumAnalyzer from '../SpectrumAnalyzer/SpectrumAnalyzer';
import InfoTooltip from '../InfoTooltip/InfoTooltip';

interface StarSearchProps {
  starData: StarRecord | null;
  onSearch: (starName: string, forceLive?: boolean) => Promise<boolean>;
  loading: boolean;
  error: string | null;
}

type CategoryKey = 'featured' | 'solar' | 'exoplanets' | 'giants' | 'hot' | 'dwarfs' | 'live';

const STAR_ORB_COLORS: Record<SpectralClass, string> = {
  O: '#60a5fa',
  B: '#93c5fd',
  A: '#f8fafc',
  F: '#fef08a',
  G: '#facc15',
  K: '#fb923c',
  M: '#f87171',
  D: '#c084fc',
};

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
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('featured');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const allStars = useMemo(() => getAllStars(), []);
  const stats = useMemo(() => getDatabaseStats(), []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return allStars.slice(0, 6);
    return allStars
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          (s.bayerName?.toLowerCase().includes(q) ?? false) ||
          (s.commonName?.toLowerCase().includes(q) ?? false) ||
          s.spectralType.toLowerCase().includes(q) ||
          s.constellation.toLowerCase().includes(q)
      )
      .slice(0, 7);
  }, [allStars, searchTerm]);

  const categories: Array<{ id: CategoryKey; label: string }> = [
    { id: 'featured', label: 'Destacadas' },
    { id: 'solar', label: 'Como el Sol' },
    { id: 'exoplanets', label: 'Con Exoplanetas' },
    { id: 'giants', label: 'Gigantes Rojas/Azules' },
    { id: 'hot', label: 'Calientes (O/B)' },
    { id: 'dwarfs', label: 'Enanas Blancas' },
    { id: 'live', label: 'Probar API NASA en vivo' },
  ];

  const categoryCards = useMemo(() => {
    if (activeCategory === 'live') {
      return [
        { name: 'HD 209458', type: 'G0V', cls: 'G' as SpectralClass, desc: 'Consulta en vivo NASA/SIMBAD', live: true },
        { name: 'Kepler-22', type: 'G5V', cls: 'G' as SpectralClass, desc: 'Planeta en zona habitable', live: true },
        { name: 'WASP-12', type: 'G0', cls: 'G' as SpectralClass, desc: 'Júpiter ultracaliente', live: true },
        { name: 'Gliese 581', type: 'M3V', cls: 'M' as SpectralClass, desc: 'Enana roja cercana (NASA)', live: true },
      ];
    }

    let list: StarRecord[] = [];
    switch (activeCategory) {
      case 'solar':
        list = allStars.filter((s) => s.spectralClass === 'G' && s.evolutionStage === 'main-sequence');
        break;
      case 'exoplanets':
        list = allStars.filter((s) => (s.exoplanetCount ?? 0) > 0);
        break;
      case 'giants':
        list = allStars.filter((s) => s.evolutionStage === 'supergiant' || s.evolutionStage === 'giant');
        break;
      case 'hot':
        list = allStars.filter((s) => s.spectralClass === 'O' || s.spectralClass === 'B');
        break;
      case 'dwarfs':
        list = allStars.filter((s) => s.spectralClass === 'D');
        break;
      default: {
        const featuredIds = ['sun', 'sirius', 'vega', 'betelgeuse', 'trappist-1', 'barnards-star'];
        list = featuredIds
          .map((id) => allStars.find((s) => s.id === id))
          .filter((s): s is StarRecord => Boolean(s));
      }
    }

    return list.slice(0, 6).map((s) => ({
      name: s.name,
      type: s.spectralType,
      cls: s.spectralClass,
      desc: `${s.teffK.toLocaleString()} K • ${s.constellation}`,
      live: false,
    }));
  }, [activeCategory, allStars]);

  const executeSearch = async (query: string, forceLive = false) => {
    const cleaned = query.trim();
    if (!cleaned) return;
    setDropdownOpen(false);
    const ok = await onSearch(cleaned, forceLive);
    if (ok) {
      setRecentSearches((prev) =>
        [cleaned, ...prev.filter((s) => s.toLowerCase() !== cleaned.toLowerCase())].slice(0, 6)
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent, forceLive = false) => {
    e.preventDefault();
    await executeSearch(searchTerm, forceLive);
  };

  const handleQuickSelect = async (starName: string, forceLive = false) => {
    setSearchTerm(starName);
    await executeSearch(starName, forceLive);
  };

  const derived = useMemo(() => (starData ? deriveStellarParameters(starData) : null), [starData]);

  return (
    <section className="star-search" id="search">
      <div className="container">
        <div className="section-header">
          <div className="analyzer-eyebrow">
            <Sparkles size={15} />
            <span>Explorador Galáctico + Laboratorio Espectral</span>
          </div>
          <h2 className="section-title">Analiza Cualquier Estrella</h2>
          <p className="section-subtitle">
            Elige una de nuestras <strong>{stats.total} estrellas verificadas</strong> o escribe cualquier nombre astronómico
            para consultarlo en vivo en <strong>NASA Exoplanet Archive</strong> y <strong>SIMBAD</strong>.
          </p>
        </div>

        {/* Intuitive Galactic Search Hub */}
        <div className="galactic-search-hub">
          <div className="hub-top-bar">
            <div className="hub-source-pill">
              <Database size={14} />
              <span>Catálogo local ({stats.total}) + APIs NASA &amp; SIMBAD</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <a href="#subir-espectro" className="hub-help-link" style={{ borderColor: 'rgba(34, 211, 238, 0.45)', color: '#67e8f9' }}>
                <Download size={14} style={{ transform: 'rotate(180deg)' }} />
                <span>Subir mi archivo (CSV / FITS)</span>
              </a>
              <a href="#guia-didactica" className="hub-help-link">
                <HelpCircle size={15} />
                <span>¿Nuevo aquí? Guía rápida</span>
              </a>
            </div>
          </div>

          <form onSubmit={(e) => handleSubmit(e, false)} className="galactic-search-form">
            <div className="search-combobox" ref={searchBoxRef}>
              <div className="search-field-shell">
                <Search className="search-field-icon" size={20} />
                <input
                  type="text"
                  value={searchTerm}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setDropdownOpen(true);
                  }}
                  placeholder="Escribe una estrella (ej: Sol, Sirius A, Betelgeuse, TRAPPIST-1, HD 209458)..."
                  className="galactic-input"
                  aria-label="Buscar estrella por nombre, tipo espectral o constelación"
                  autoComplete="off"
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="clear-input-btn"
                    onClick={() => {
                      setSearchTerm('');
                      setDropdownOpen(true);
                    }}
                    aria-label="Limpiar búsqueda"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {dropdownOpen && (
                <div className="search-dropdown" role="listbox" aria-label="Sugerencias de estrellas">
                  <div className="dropdown-section-label">
                    {searchTerm.trim() ? 'Coincidencias en el catálogo' : 'Estrellas sugeridas para empezar'}
                  </div>
                  {suggestions.length > 0 ? (
                    suggestions.map((star) => (
                      <button
                        key={star.id}
                        type="button"
                        role="option"
                        className="dropdown-item"
                        onClick={() => handleQuickSelect(star.name, false)}
                      >
                        <span
                          className="star-orb-dot"
                          style={{
                            background: STAR_ORB_COLORS[star.spectralClass],
                            boxShadow: `0 0 10px ${STAR_ORB_COLORS[star.spectralClass]}`,
                          }}
                        />
                        <span className="dropdown-star-main">
                          <strong>{star.name}</strong>
                          {star.bayerName && <small> ({star.bayerName})</small>}
                        </span>
                        <span className="dropdown-star-meta">
                          <span className="mini-type-badge">{star.spectralType}</span>
                          <span>{star.teffK.toLocaleString()} K</span>
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="dropdown-empty">
                      No está en las {stats.total} estrellas locales — puedes consultarla en vivo en NASA / SIMBAD:
                    </div>
                  )}

                  {searchTerm.trim() && (
                    <button
                      type="button"
                      className="dropdown-live-action"
                      onClick={() => handleQuickSelect(searchTerm, true)}
                    >
                      <Globe size={16} />
                      <span>
                        Buscar <strong>“{searchTerm.trim()}”</strong> en vivo en NASA / SIMBAD →
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="search-cta-group">
              <button
                type="submit"
                className="btn-galactic-primary"
                disabled={loading || !searchTerm.trim()}
              >
                {loading ? (
                  <>
                    <span className="loading-spinner-small" />
                    Analizando...
                  </>
                ) : (
                  <>
                    <Zap size={18} />
                    Analizar
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn-galactic-live"
                disabled={loading || !searchTerm.trim()}
                onClick={(e) => handleSubmit(e, true)}
                title="Consultar directamente en NASA Exoplanet Archive TAP y SIMBAD TAP"
              >
                <Globe size={17} />
                NASA / SIMBAD
              </button>
            </div>
          </form>

          {/* Beginner-friendly Category Explorer */}
          <div className="quick-explore-area">
            <div className="category-pills" role="tablist" aria-label="Categorías de estrellas">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat.id}
                  className={`category-pill ${activeCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="quick-stars-grid">
              {categoryCards.map((star) => (
                <button
                  key={star.name}
                  type="button"
                  className={`quick-star-card ${starData?.name === star.name ? 'active' : ''}`}
                  onClick={() => handleQuickSelect(star.name, star.live)}
                  disabled={loading}
                >
                  <span
                    className="star-orb-dot lg"
                    style={{
                      background: STAR_ORB_COLORS[star.cls],
                      boxShadow: `0 0 12px ${STAR_ORB_COLORS[star.cls]}`,
                    }}
                  />
                  <span className="quick-star-text">
                    <strong>{star.name}</strong>
                    <span>
                      {star.type} • {star.desc}
                    </span>
                  </span>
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
          <div className="results-container galactic-result-card">
            <div className="star-header">
              <div className="star-title">
                <div
                  className="result-star-orb"
                  style={{
                    background: STAR_ORB_COLORS[starData.spectralClass],
                    boxShadow: `0 0 26px ${STAR_ORB_COLORS[starData.spectralClass]}`,
                  }}
                  aria-hidden="true"
                />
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
                      <span className="exoplanet-pill">
                        {starData.exoplanetCount} exoplaneta(s) confirmado(s)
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
                  Catálogo &amp; H-R
                </Link>
              </div>
            </div>

            {/* Physical Parameters Grid with Beginner-Friendly Tooltips */}
            <div className="basic-info-grid">
              <div className="info-card">
                <div className="info-icon"><Thermometer size={20} /></div>
                <div className="info-content">
                  <label>
                    Temperatura Efectiva (T_eff)
                    <InfoTooltip
                      title="Temperatura Efectiva"
                      explanation="Temperatura superficial promedio de la estrella en Kelvin. Determina su color: rojas (~3,500 K) son frías y azules (>15,000 K) son muy calientes."
                      example="El Sol tiene 5,772 K."
                    />
                  </label>
                  <strong>{formatNum(starData.teffK, starData.teffErrK, 'K', 0)}</strong>
                </div>
              </div>

              <div className="info-card">
                <div className="info-icon"><Gauge size={20} /></div>
                <div className="info-content">
                  <label>
                    Magnitud Aparente (m_V)
                    <InfoTooltip
                      title="Magnitud Aparente vs. Absoluta"
                      explanation="m_V es el brillo que vemos desde la Tierra; M_V es su brillo real a 10 pársecs. Cuanto más bajo o negativo es el número, más brillante es la estrella."
                      example="Sirius A tiene m_V = -1.46."
                    />
                  </label>
                  <strong>
                    {starData.magnitudeV.toFixed(2)} mag
                    {derived.absoluteMagV ? ` (M_V: ${derived.absoluteMagV.value.toFixed(2)})` : ''}
                  </strong>
                </div>
              </div>

              <div className="info-card">
                <div className="info-icon"><MapPin size={20} /></div>
                <div className="info-content">
                  <label>
                    Distancia (Paralaje)
                    <InfoTooltip
                      title="Distancia Estelar"
                      explanation="Distancia calculada a partir del ángulo de paralaje (en milisegundos de arco) medido por satélites como Gaia o Hipparcos. 1 año luz ≈ 9.46 billones de km."
                      example="Proxima Centauri está a 4.25 años luz."
                    />
                  </label>
                  <strong>
                    {starData.id === 'sun'
                      ? '1.000 UA (8.3 min luz)'
                      : formatNum(starData.distanceLy, starData.distanceErrLy, 'ly', 2)}
                  </strong>
                </div>
              </div>

              <div className="info-card">
                <div className="info-icon"><Star size={20} /></div>
                <div className="info-content">
                  <label>
                    Masa / Radio
                    <InfoTooltip
                      title="Masa (M☉) y Radio (R☉)"
                      explanation="Comparados con el Sol (1 M☉ y 1 R☉). La masa determina cuánto vivirá la estrella; el radio se deriva por la ley de Stefan-Boltzmann."
                      example="Betelgeuse tiene ~764 veces el radio del Sol."
                    />
                  </label>
                  <strong>
                    {formatNum(starData.massSolar, starData.massErrSolar, 'M☉', 2)} /{' '}
                    {formatNum(starData.radiusSolar ?? derived.radiusSolar?.value, starData.radiusErrSolar, 'R☉', 2)}
                  </strong>
                </div>
              </div>

              <div className="info-card">
                <div className="info-icon"><Zap size={20} /></div>
                <div className="info-content">
                  <label>
                    Luminosidad Bolométrica
                    <InfoTooltip
                      title="Luminosidad Bolométrica (L☉)"
                      explanation="Energía total que irradia la estrella en todas las longitudes de onda, comparada con el Sol (1 L☉ = 3.828 × 10²⁶ W)."
                      example="Rigel brilla como ~120,000 soles."
                    />
                  </label>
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
                  <label>
                    Gravedad Superficial (log g)
                    <InfoTooltip
                      title="Gravedad Superficial (log g)"
                      explanation="Logaritmo de la aceleración gravitacional en la superficie (cm/s²). Permite distinguir gigantes infladas (log g ~ 1–2) de enanas densas (log g ~ 4.5–8)."
                      example="El Sol tiene log g = 4.44 dex."
                    />
                  </label>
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
                  <label>
                    Metalicidad [Fe/H]
                    <InfoTooltip
                      title="Metalicidad [Fe/H]"
                      explanation="Proporción logarítmica de hierro respecto al hidrógeno comparada con el Sol. 0.00 dex equivale al Sol; valores negativos indican estrellas más antiguas y pobres en metales."
                      example="Arcturus tiene -0.52 dex (~30% del hierro solar)."
                    />
                  </label>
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
                  <label>
                    Velocidad Radial / Pico Wien
                    <InfoTooltip
                      title="Velocidad Radial y Pico de Wien"
                      explanation="v_r indica si la estrella se acerca (-) o se aleja (+) de nosotros por efecto Doppler. λ_max es el color donde emite su máxima energía según la ley de Wien."
                      example="El pico del Sol está en 502 nm (verde-cian)."
                    />
                  </label>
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

            {/* Photospheric Species & Mass Fraction */}
            <div className="elements-section">
              <h4>
                Especies Fotosféricas Activas (380–720 nm)
                <InfoTooltip
                  title="Especies Fotosféricas"
                  explanation="Átomos e iones que producen líneas de absorción visibles a la temperatura de esta estrella. En estrellas frías (<4,000 K) predominan moléculas como el Óxido de Titanio (TiO)."
                />
              </h4>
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
                      { label: 'Hidrógeno (X)', value: starData.massFraction.X, color: '#22d3ee' },
                      { label: 'Helio (Y)', value: starData.massFraction.Y, color: '#a855f7' },
                      { label: 'Metales Z (A > 4)', value: starData.massFraction.Z, color: '#f97316' },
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
              <p className="coords-line">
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
                  onClick={() => handleQuickSelect(search)}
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
