import React, { useState, useEffect } from 'react';
import { Search, Filter, Star, Thermometer, MapPin, Zap, Download, Eye, Database as DatabaseIcon, Grid, List } from 'lucide-react';
import './StarDatabase.css';
import { StarData } from '../types';
import { getAllStars, getDatabaseStats } from '../utils/starDatabase'; // Cambia esto

interface StarDatabaseProps {
  starData: StarData | null;
  onSearch: (starName: string) => Promise<void>;
  loading: boolean;
}

const StarDatabase: React.FC<StarDatabaseProps> = ({ starData, onSearch, loading }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedStar, setSelectedStar] = useState<StarData | null>(null);
  const [filteredStars, setFilteredStars] = useState<any[]>(getAllStars()); // Usa getAllStars()

  // Filter stars based on search and filter
  useEffect(() => {
    let filtered = getAllStars(); // Usa getAllStars()

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((star: any) =>
        star.name.toLowerCase().includes(query) ||
        star.type.toLowerCase().includes(query) ||
        star.elements.some((el: string) => el.toLowerCase().includes(query)) ||
        star.description?.toLowerCase().includes(query)
      );
    }

    // Type filter
    if (filterType !== 'all') {
      const typeLetter = filterType.charAt(0).toUpperCase();
      filtered = filtered.filter((star: any) => star.type.startsWith(typeLetter));
    }

    setFilteredStars(filtered);
  }, [searchQuery, filterType]);

  // Handle star selection
  const handleStarSelect = (star: any) => {
    setSelectedStar({
      id: star.id,
      name: star.name,
      type: star.type,
      temperature: star.temperature,
      magnitude: star.magnitude,
      distance: star.distance,
      elements: star.elements,
      spectralData: star.composition,
      description: star.description,
      apisUsed: [star.source],
      coordinates: `${star.coordinates.rightAscension}, ${star.coordinates.declination}`,
      source: star.source,
      constellation: star.constellation,
      mass: star.mass,
      radius: star.radius,
      luminosity: star.luminosity,
      age: star.age,
      spectralClass: star.spectralClass,
      evolutionStage: star.evolutionStage,
      bayerName: star.bayerName,
      commonName: star.commonName
    });
  };

  // Handle quick search
  const handleQuickSearch = (starName: string) => {
    setSearchQuery(starName);
    onSearch(starName);
  };

  // Star types for filter
  const starTypes = [
    { id: 'all', label: 'Todos los Tipos' },
    { id: 'o', label: 'Tipo O (Muy Calientes)' },
    { id: 'b', label: 'Tipo B (Calientes)' },
    { id: 'a', label: 'Tipo A (Blancas)' },
    { id: 'f', label: 'Tipo F (Amarillo-blancas)' },
    { id: 'g', label: 'Tipo G (Amarillas, como el Sol)' },
    { id: 'k', label: 'Tipo K (Naranjas)' },
    { id: 'm', label: 'Tipo M (Rojas)' },
  ];

  // Statistics
  const stats = getDatabaseStats(); // Usa getDatabaseStats()

  return (
    <div className="database-page">
      <div className="container">
        {/* Header */}
        <div className="database-header">
          <div className="header-content">
            <div className="header-badge">
              <DatabaseIcon size={24} />
              <span>Base de Datos Científica</span>
            </div>
            <h1 className="database-title">Catálogo de Estrellas</h1>
            <p className="database-description">
              Explora nuestra colección de estrellas con datos científicos verificados.
              Cada entrada incluye composición química, tipo espectral y más.
            </p>
          </div>

          {/* Stats */}
          <div className="database-stats">
            <div className="stat-card">
              <div className="stat-icon">
                <Star size={20} />
              </div>
              <div className="stat-content">
                <strong>{stats.total}</strong>
                <span>Estrellas</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <Zap size={20} />
              </div>
              <div className="stat-content">
                <strong>{stats.spectralClasses}</strong>
                <span>Tipos Espectrales</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <Thermometer size={20} />
              </div>
              <div className="stat-content">
                <strong>{stats.elements}</strong>
                <span>Elementos Detectados</span>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="database-controls">
          <div className="search-container">
            <div className="search-input-wrapper">
              <Search className="search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar estrellas por nombre, tipo o elemento..."
                className="search-input"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="clear-search"
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>
            <button className="search-action" onClick={() => onSearch(searchQuery)}>
              <Zap size={18} />
              Buscar Estrella
            </button>
          </div>

          <div className="filter-controls">
            <div className="view-toggle">
              <button
                className={`view-button ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
              >
                <Grid size={20} />
              </button>
              <button
                className={`view-button ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                aria-label="List view"
              >
                <List size={20} />
              </button>
            </div>

            <div className="type-filter">
              <Filter size={18} />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="filter-select"
              >
                {starTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <button className="export-button">
              <Download size={18} />
              Exportar Datos
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="database-content">
          {/* Stars List/Grid */}
          <div className={`stars-container ${viewMode}`}>
            {filteredStars.length > 0 ? (
              filteredStars.map((star: any) => (
                <div
                  key={star.id}
                  className={`star-card ${selectedStar?.id === star.id ? 'selected' : ''}`}
                  onClick={() => handleStarSelect(star)}
                >
                  <div className="star-card-header">
                    <div className="star-icon">
                      <Star size={20} />
                    </div>
                    <div className="star-title">
                      <h3>{star.name}</h3>
                      <span className="star-type">{star.type}</span>
                    </div>
                    <button
                      className="quick-view"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickSearch(star.name);
                      }}
                      title="Ver detalles"
                    >
                      <Eye size={16} />
                    </button>
                  </div>

                  <div className="star-details">
                    <div className="detail">
                      <Thermometer size={16} />
                      <span>{star.temperature}</span>
                    </div>
                    <div className="detail">
                      <MapPin size={16} />
                      <span>{star.distance}</span>
                    </div>
                    <div className="detail">
                      <Zap size={16} />
                      <span>Mag: {star.magnitude}</span>
                    </div>
                  </div>

                  <div className="star-elements">
                    <div className="elements-label">Elementos:</div>
                    <div className="elements-tags">
                      {star.elements.slice(0, 4).map((element: string, idx: number) => (
                        <span key={idx} className="element-tag">
                          {element}
                        </span>
                      ))}
                      {star.elements.length > 4 && (
                        <span className="element-more">
                          +{star.elements.length - 4}
                        </span>
                      )}
                    </div>
                  </div>

                  {star.description && (
                    <p className="star-description">
                      {star.description.length > 100
                        ? `${star.description.substring(0, 100)}...`
                        : star.description}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <div className="no-results">
                <DatabaseIcon size={48} />
                <h3>No se encontraron estrellas</h3>
                <p>Intenta con otros términos de búsqueda o filtros.</p>
              </div>
            )}
          </div>

          {/* Selected Star Details */}
          {selectedStar && (
            <div className="star-detail-panel">
              <div className="detail-header">
                <h3>Detalles de {selectedStar.name}</h3>
                <button
                  className="close-detail"
                  onClick={() => setSelectedStar(null)}
                  aria-label="Close details"
                >
                  ×
                </button>
              </div>

              <div className="detail-content">
                <div className="detail-section">
                  <h4>Información Básica</h4>
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Tipo Espectral</label>
                      <strong>{selectedStar.type}</strong>
                    </div>
                    <div className="info-item">
                      <label>Temperatura</label>
                      <strong>{selectedStar.temperature}</strong>
                    </div>
                    <div className="info-item">
                      <label>Magnitud</label>
                      <strong>{selectedStar.magnitude}</strong>
                    </div>
                    <div className="info-item">
                      <label>Distancia</label>
                      <strong>{selectedStar.distance}</strong>
                    </div>
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Composición Química</h4>
                  <div className="elements-detail">
                    {selectedStar.elements.map((element: string, idx: number) => (
                      <div key={idx} className="element-detail">
                        <div className="element-symbol">{element}</div>
                        <div className="element-info">
                          <span className="element-name">
                            {getElementName(element)}
                          </span>
                          {selectedStar.spectralData && (
                            <span className="element-percentage">
                              {selectedStar.spectralData[element.toLowerCase()] || '—'}%
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedStar.spectralData && (
                  <div className="detail-section">
                    <h4>Distribución de Elementos</h4>
                    <div className="composition-bars">
                      {Object.entries(selectedStar.spectralData).map(([element, percentage]) => (
                        <div key={element} className="composition-item">
                          <div className="element-label">
                            <span>{element.charAt(0).toUpperCase() + element.slice(1)}</span>
                            <span>{percentage}%</span>
                          </div>
                          <div className="percentage-bar">
                            <div
                              className="bar-fill"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedStar.description && (
                  <div className="detail-section">
                    <h4>Descripción</h4>
                    <p className="star-full-description">{selectedStar.description}</p>
                  </div>
                )}

                <div className="detail-actions">
                  <button
                    className="action-button primary"
                    onClick={() => handleQuickSearch(selectedStar.name)}
                  >
                    <Eye size={18} />
                    Analizar en Detalle
                  </button>
                  <button className="action-button secondary">
                    <Download size={18} />
                    Descargar Datos
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Database Info - Elimina la sección de APIs */}
        <div className="database-features">
          <h3>Características de Nuestra Base de Datos</h3>
          <div className="features-grid">
            <div className="feature-item">
              <DatabaseIcon size={24} />
              <div>
                <h4>100 Estrellas</h4>
                <p>Desde las más brillantes hasta estrellas especiales</p>
              </div>
            </div>
            <div className="feature-item">
              <Star size={24} />
              <div>
                <h4>Datos Completos</h4>
                <p>Temperatura, composición, masa, radio y más</p>
              </div>
            </div>
            <div className="feature-item">
              <Thermometer size={24} />
              <div>
                <h4>Información Verificada</h4>
                <p>Basada en investigaciones científicas reales</p>
              </div>
            </div>
            <div className="feature-item">
              <Zap size={24} />
              <div>
                <h4>Sin Internet</h4>
                <p>Todos los datos almacenados localmente</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper function
function getElementName(symbol: string): string {
  const elements: Record<string, string> = {
    'H': 'Hidrógeno',
    'He': 'Helio',
    'C': 'Carbono',
    'O': 'Oxígeno',
    'Fe': 'Hierro',
    'Ca': 'Calcio',
    'Mg': 'Magnesio',
    'Si': 'Silicio',
    'Na': 'Sodio',
    'Ni': 'Níquel',
    'Cr': 'Cromo',
    'Mn': 'Manganeso',
    'Co': 'Cobalto',
    'Ti': 'Titanio',
    'Al': 'Aluminio',
    'Sc': 'Escandio'
  };
  return elements[symbol] || symbol;
}

export default StarDatabase;