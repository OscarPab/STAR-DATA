import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Star,
  Thermometer,
  MapPin,
  Zap,
  Download,
  Eye,
  Database as DatabaseIcon,
  Grid,
  List,
} from 'lucide-react';
import './StarDatabase.css';
import { SpectralClass, StarRecord } from '../types';
import { getAllStars, getDatabaseStats } from '../utils/starDatabase';
import { deriveStellarParameters } from '../physics';
import { exportCatalogToCSV, exportStarReportJSON } from '../utils/exportData';
import HRDiagram from '../components/HRDiagram/HRDiagram';

interface StarDatabaseProps {
  onSelectAndAnalyze: (star: StarRecord) => void;
}

const StarDatabase: React.FC<StarDatabaseProps> = ({ onSelectAndAnalyze }) => {
  const navigate = useNavigate();
  const allStars = useMemo(() => getAllStars(), []);
  const stats = useMemo(() => getDatabaseStats(), []);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | SpectralClass>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedStar, setSelectedStar] = useState<StarRecord | null>(allStars[0] ?? null);

  const filteredStars = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return allStars.filter((star) => {
      const matchesClass = filterType === 'all' || star.spectralClass === filterType;
      if (!matchesClass) return false;
      if (!query) return true;
      return (
        star.name.toLowerCase().includes(query) ||
        (star.bayerName?.toLowerCase().includes(query) ?? false) ||
        (star.commonName?.toLowerCase().includes(query) ?? false) ||
        star.spectralType.toLowerCase().includes(query) ||
        star.constellation.toLowerCase().includes(query) ||
        star.elements.some((el) => el.toLowerCase().includes(query))
      );
    });
  }, [allStars, searchQuery, filterType]);

  const starTypes: Array<{ id: 'all' | SpectralClass; label: string }> = [
    { id: 'all', label: `Todos los Tipos (${stats.total})` },
    { id: 'O', label: 'Tipo O (> 30,000 K)' },
    { id: 'B', label: 'Tipo B (10,000–30,000 K)' },
    { id: 'A', label: 'Tipo A (7,300–10,000 K)' },
    { id: 'F', label: 'Tipo F (6,000–7,300 K)' },
    { id: 'G', label: 'Tipo G (5,300–6,000 K, Sol)' },
    { id: 'K', label: 'Tipo K (3,900–5,300 K)' },
    { id: 'M', label: 'Tipo M (< 3,900 K)' },
    { id: 'D', label: 'Tipo D (Enanas Blancas)' },
  ];

  const handleAnalyzeInDetail = (star: StarRecord) => {
    onSelectAndAnalyze(star);
    navigate('/analyzer');
  };

  const selectedDerived = useMemo(
    () => (selectedStar ? deriveStellarParameters(selectedStar) : null),
    [selectedStar]
  );

  return (
    <div className="database-page">
      <div className="container">
        {/* Header */}
        <div className="database-header">
          <div className="header-content">
            <div className="header-badge">
              <DatabaseIcon size={24} />
              <span>Catálogo Astrofísico Verificado</span>
            </div>
            <h1 className="database-title">Catálogo de Estrellas y Diagrama H-R</h1>
            <p className="database-description">
              Colección curada de {stats.total} estrellas únicas con parámetros numéricos, incertidumbres
              y referencias bibliográficas (IAU 2015, Gaia DR3, Hipparcos y NASA Exoplanet Archive).
            </p>
          </div>

          <div className="database-stats">
            <div className="stat-card">
              <div className="stat-icon"><Star size={20} /></div>
              <div className="stat-content">
                <strong>{stats.total}</strong>
                <span>Estrellas Únicas</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon"><Zap size={20} /></div>
              <div className="stat-content">
                <strong>{stats.spectralClasses}</strong>
                <span>Clases (O–M + D)</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon"><Thermometer size={20} /></div>
              <div className="stat-content">
                <strong>{stats.exoplanetHosts}</strong>
                <span>Anfitrionas Exoplanetas</span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Hertzsprung-Russell Diagram */}
        <HRDiagram
          stars={filteredStars}
          selectedStarId={selectedStar?.id}
          onSelectStar={(star) => setSelectedStar(star)}
        />

        {/* Controls */}
        <div className="database-controls">
          <div className="search-container">
            <div className="search-input-wrapper">
              <Search className="search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar por nombre, Bayer, tipo espectral, constelación o elemento..."
                className="search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="clear-search"
                  aria-label="Limpiar búsqueda"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          <div className="filter-controls">
            <div className="view-toggle">
              <button
                type="button"
                className={`view-button ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                aria-label="Vista cuadrícula"
              >
                <Grid size={20} />
              </button>
              <button
                type="button"
                className={`view-button ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                aria-label="Vista lista"
              >
                <List size={20} />
              </button>
            </div>

            <div className="type-filter">
              <Filter size={18} />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as 'all' | SpectralClass)}
                className="filter-select"
              >
                {starTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="export-button"
              onClick={() => exportCatalogToCSV(filteredStars)}
            >
              <Download size={18} />
              Exportar CSV ({filteredStars.length})
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div
          className="database-content"
          style={selectedStar ? undefined : { gridTemplateColumns: '1fr' }}
        >
          <div className={`stars-container ${viewMode}`}>
            {filteredStars.length > 0 ? (
              filteredStars.map((star) => (
                <div
                  key={star.id}
                  className={`star-card ${selectedStar?.id === star.id ? 'selected' : ''}`}
                  onClick={() => setSelectedStar(star)}
                >
                  <div className="star-card-header">
                    <div className="star-icon"><Star size={20} /></div>
                    <div className="star-title">
                      <h3>{star.name}</h3>
                      <span className="star-type">{star.spectralType}</span>
                    </div>
                    <button
                      type="button"
                      className="quick-view"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAnalyzeInDetail(star);
                      }}
                      title="Abrir en el Analizador Espectral"
                    >
                      <Eye size={16} />
                    </button>
                  </div>

                  <div className="star-details">
                    <div className="detail">
                      <Thermometer size={16} />
                      <span>{star.teffK.toLocaleString()} K</span>
                    </div>
                    <div className="detail">
                      <MapPin size={16} />
                      <span>
                        {star.id === 'sun' ? '1 UA' : `${star.distanceLy.toLocaleString()} ly`}
                      </span>
                    </div>
                    <div className="detail">
                      <Zap size={16} />
                      <span>m_V: {star.magnitudeV.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="star-elements">
                    <div className="elements-label">Especies activas:</div>
                    <div className="elements-tags">
                      {star.elements.slice(0, 5).map((element) => (
                        <span key={element} className="element-tag">
                          {element}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="star-description">
                    {star.description.length > 105
                      ? `${star.description.substring(0, 105)}...`
                      : star.description}
                  </p>
                </div>
              ))
            ) : (
              <div className="no-results">
                <DatabaseIcon size={48} />
                <h3>No se encontraron estrellas</h3>
                <p>Prueba con otros filtros o utiliza la búsqueda en vivo en NASA / SIMBAD en la página principal.</p>
              </div>
            )}
          </div>

          {selectedStar && selectedDerived && (
            <div className="star-detail-panel">
              <div className="detail-header">
                <h3>{selectedStar.name}</h3>
                <button
                  type="button"
                  className="close-detail"
                  onClick={() => setSelectedStar(null)}
                  aria-label="Cerrar detalles"
                >
                  ×
                </button>
              </div>

              <div className="detail-content">
                <div className="detail-section">
                  <h4>Parámetros Astrofísicos</h4>
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Tipo Espectral</label>
                      <strong>{selectedStar.spectralType}</strong>
                    </div>
                    <div className="info-item">
                      <label>T_eff</label>
                      <strong>
                        {selectedStar.teffK.toLocaleString()}
                        {selectedStar.teffErrK ? ` ± ${selectedStar.teffErrK}` : ''} K
                      </strong>
                    </div>
                    <div className="info-item">
                      <label>m_V / M_V</label>
                      <strong>
                        {selectedStar.magnitudeV.toFixed(2)}
                        {selectedDerived.absoluteMagV
                          ? ` / ${selectedDerived.absoluteMagV.value.toFixed(2)}`
                          : ''}
                      </strong>
                    </div>
                    <div className="info-item">
                      <label>Distancia</label>
                      <strong>
                        {selectedStar.id === 'sun'
                          ? '1.000 UA'
                          : `${selectedStar.distanceLy.toLocaleString()} ly`}
                      </strong>
                    </div>
                    <div className="info-item">
                      <label>Masa / Radio</label>
                      <strong>
                        {selectedStar.massSolar !== undefined ? `${selectedStar.massSolar} M☉` : '—'} /{' '}
                        {selectedStar.radiusSolar !== undefined ? `${selectedStar.radiusSolar} R☉` : '—'}
                      </strong>
                    </div>
                    <div className="info-item">
                      <label>Luminosidad</label>
                      <strong>
                        {selectedStar.luminositySolar !== undefined
                          ? `${selectedStar.luminositySolar.toLocaleString()} L☉`
                          : '—'}
                      </strong>
                    </div>
                    <div className="info-item">
                      <label>log g / [Fe/H]</label>
                      <strong>
                        {selectedStar.logG !== undefined ? `${selectedStar.logG.toFixed(2)}` : '—'} /{' '}
                        {selectedStar.metallicityFeH !== undefined
                          ? `${selectedStar.metallicityFeH >= 0 ? '+' : ''}${selectedStar.metallicityFeH.toFixed(2)} dex`
                          : '—'}
                      </strong>
                    </div>
                    <div className="info-item">
                      <label>Pico de Wien (λ_max)</label>
                      <strong>{selectedDerived.wienPeakNm.toFixed(1)} nm</strong>
                    </div>
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Notas y Fuente</h4>
                  <p className="star-full-description">{selectedStar.description}</p>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                    <strong>Fuente:</strong> {selectedStar.source}
                  </p>
                </div>

                <div className="detail-actions">
                  <button
                    type="button"
                    className="action-button primary"
                    onClick={() => handleAnalyzeInDetail(selectedStar)}
                  >
                    <Eye size={18} />
                    Analizar Espectro
                  </button>
                  <button
                    type="button"
                    className="action-button secondary"
                    onClick={() => exportStarReportJSON(selectedStar, selectedDerived)}
                  >
                    <Download size={18} />
                    Descargar JSON
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StarDatabase;
