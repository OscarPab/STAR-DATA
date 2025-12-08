import React, { useState, useEffect } from 'react';
import { Search, Star, Thermometer, Gauge, MapPin, Zap, AlertCircle, Download, ExternalLink, Sparkles, Globe, Database } from 'lucide-react';
import './StarSearch.css';
import { StarData } from '../../types';
import { getAllStars } from '../../utils/starDatabase';

interface StarSearchProps {
  starData: StarData | null;
  onSearch: (starName: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

const StarSearch: React.FC<StarSearchProps> = ({ starData, onSearch, loading, error }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [spectralGraph, setSpectralGraph] = useState<{ wavelengths: number[], intensities: number[] } | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [availableStars, setAvailableStars] = useState<string[]>([]);

  // Cargar estrellas disponibles al inicio
  useEffect(() => {
    const stars = getAllStars().map(star => star.name);
    setAvailableStars(stars);
  }, []);

  // Estrellas populares para búsqueda rápida
  const popularStars = [
    { name: 'Sirius', type: 'A1V', desc: 'La estrella más brillante' },
    { name: 'Vega', type: 'A0V', desc: 'Estrella de referencia' },
    { name: 'Betelgeuse', type: 'M1I', desc: 'Supergigante roja' },
    { name: 'Rigel', type: 'B8Ia', desc: 'Supergigante azul' },
    { name: 'Arcturus', type: 'K1.5III', desc: 'Gigante naranja' },
    { name: 'Altair', type: 'A7V', desc: 'Triángulo de Verano' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    await onSearch(searchTerm);
    
    // Agregar a búsquedas recientes
    setRecentSearches(prev => {
      const updated = [searchTerm, ...prev.filter(s => s !== searchTerm)].slice(0, 5);
      return updated;
    });
  };

  // Generate spectral graph when star data changes
  useEffect(() => {
    if (starData && starData.elements) {
      // Parse temperature string to number (remove K and commas)
      const tempStr = starData.temperature.replace(/[^0-9]/g, '');
      const temperature = parseInt(tempStr) || 6000;
      
      const graphData = generateSpectralData(starData.elements, temperature);
      setSpectralGraph(graphData);
    }
  }, [starData]);

  // Get spectral lines for detected elements
  const getSpectralLines = () => {
    if (!starData) return [];
    
    const lines: Array<{wavelength: number, element: string, name: string}> = [];
    starData.elements.forEach(element => {
      const elementLines = SPECTRAL_LINES[element as keyof typeof SPECTRAL_LINES];
      if (elementLines) {
        elementLines.forEach(line => {
          lines.push({
            wavelength: line.wavelength,
            element: line.element,
            name: line.name
          });
        });
      }
    });
    
    return lines.slice(0, 10); // Limit to 10 lines
  };

  const handleStarClick = (starName: string) => {
    setSearchTerm(starName);
    onSearch(starName);
  };

  return (
    <section className="star-search" id="search">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Explorador de Estrellas</h2>
          <p className="section-subtitle">
            Busca en nuestra base de datos de 100 estrellas con datos científicos completos
          </p>
        </div>

        {/* Search Section */}
        <div className="search-container">
          <div className="database-source-banner">
            <div className="database-badge">
              <Database size={16} />
              <span>Base de Datos StarSpectra</span>
            </div>
            <div className="database-info">
              <Sparkles size={14} />
              <span>100 estrellas • Datos científicos completos • Sin conexión requerida</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="search-form">
            <div className="search-input-group">
              <Search className="search-icon" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Nombre de la estrella (ej: Sirius, Vega, Betelgeuse)..."
                className="search-input"
                list="star-suggestions"
              />
              <datalist id="star-suggestions">
                {availableStars.map((star) => (
                  <option key={star} value={star} />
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
                    Buscando...
                  </>
                ) : (
                  <>
                    <Zap size={18} />
                    Buscar Estrella
                  </>
                )}
              </button>
            </div>
            
            <div className="search-hint">
              <AlertCircle size={16} />
              <span>
                {availableStars.some(star => 
                  star.toLowerCase() === searchTerm.toLowerCase()
                ) 
                  ? `"${searchTerm}" está disponible en nuestra base de datos`
                  : "Ejemplos: Sirius, Vega, Betelgeuse, Rigel, Arcturus, Altair"}
              </span>
            </div>
          </form>

          {/* Popular Stars */}
          <div className="popular-stars">
            <h4>
              <Star size={18} />
              Estrellas Populares
            </h4>
            <div className="stars-grid">
              {popularStars.map((star, index) => (
                <button
                  key={index}
                  className="star-button"
                  onClick={() => handleStarClick(star.name)}
                  disabled={loading}
                >
                  <div className="star-button-content">
                    <Star size={16} />
                    <div className="star-info">
                      <strong>{star.name}</strong>
                      <span>{star.type} • {star.desc}</span>
                    </div>
                    <span className="database-badge-small">
                      <Database size={12} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Database Info */}
          <div className="database-info-card">
            <div className="database-info-header">
              <Database size={20} />
              <h4>Nuestra Base de Datos</h4>
            </div>
            <div className="database-info-content">
              <p>
                StarSpectra incluye una base de datos completa de 100 estrellas con 
                información científica verificada incluyendo composición química, 
                temperatura, masa, radio y datos astrométricos.
              </p>
              <div className="database-stats">
                <span className="stat">
                  <strong>100</strong> Estrellas
                </span>
                <span className="stat">
                  <strong>7</strong> Tipos espectrales
                </span>
                <span className="stat">
                  <strong>15+</strong> Elementos químicos
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            <AlertCircle size={20} />
            <div>
              <strong>Error de búsqueda</strong>
              <p>{error}</p>
              <p className="error-suggestion">
                Sugerencia: Intenta con nombres como "Sirius", "Vega" o "Betelgeuse".
              </p>
            </div>
          </div>
        )}

        {/* Results Section */}
        {starData && (
          <div className="results-container">
            <div className="star-header">
              <div className="star-title">
                <Star className="title-icon" />
                <div>
                  <h3>{starData.name}</h3>
                  <div className="star-metadata">
                    <span className="star-type">{starData.type}</span>
                    <span className="data-source">
                      <Database size={14} />
                      {starData.source}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="star-actions">
                <button className="action-button">
                  <Download size={18} />
                  Exportar Datos
                </button>
                <a 
                  href="/database"
                  className="action-button"
                >
                  <ExternalLink size={18} />
                  Ver en Catálogo
                </a>
              </div>
            </div>

            {/* Basic Info */}
            <div className="basic-info-grid">
              <div className="info-card">
                <div className="info-icon">
                  <Thermometer size={20} />
                </div>
                <div className="info-content">
                  <label>Temperatura</label>
                  <strong>{starData.temperature}</strong>
                </div>
              </div>
              
              <div className="info-card">
                <div className="info-icon">
                  <Gauge size={20} />
                </div>
                <div className="info-content">
                  <label>Magnitud</label>
                  <strong>{starData.magnitude}</strong>
                </div>
              </div>
              
              <div className="info-card">
                <div className="info-icon">
                  <MapPin size={20} />
                </div>
                <div className="info-content">
                  <label>Distancia</label>
                  <strong>{starData.distance}</strong>
                </div>
              </div>
              
              <div className="info-card">
                <div className="info-icon">
                  <Star size={20} />
                </div>
                <div className="info-content">
                  <label>Tipo Espectral</label>
                  <strong>{starData.type}</strong>
                </div>
              </div>
            </div>

            {/* Elements Detected */}
            <div className="elements-section">
              <h4>Elementos Químicos Detectados</h4>
              <div className="elements-grid">
                {starData.elements.map((element, index) => (
                  <div key={index} className="element-chip">
                    <div className="element-symbol">{element}</div>
                    <div className="element-name">
                      {getElementName(element)}
                    </div>
                  </div>
                ))}
              </div>
              
              {starData.spectralData && (
                <div className="composition-chart">
                  <div className="composition-header">
                    <h5>Composición Química (%)</h5>
                    <span className="data-source">Datos de {starData.source}</span>
                  </div>
                  <div className="composition-bars">
                    {Object.entries(starData.spectralData).map(([element, percentage]) => (
                      <div key={element} className="composition-item">
                        <div className="element-label">
                          <span>{element.charAt(0).toUpperCase() + element.slice(1)}</span>
                          <span>{percentage}%</span>
                        </div>
                        <div className="percentage-bar">
                          <div 
                            className="bar-fill"
                            style={{ 
                              width: `${percentage}%`,
                              background: getElementColor(element)
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Spectral Graph */}
            {spectralGraph && (
              <div className="spectral-section">
                <h4>Espectro Simulado</h4>
                <div className="spectral-graph">
                  <div className="graph-container">
                    <div className="graph-y-axis">
                      <span>100%</span>
                      <span>75%</span>
                      <span>50%</span>
                      <span>25%</span>
                      <span>0%</span>
                    </div>
                    <div className="graph-content">
                      <div className="graph-grid">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div key={i} className="grid-line horizontal"></div>
                        ))}
                        {Array.from({ length: 10 }).map((_, i) => (
                          <div key={i} className="grid-line vertical"></div>
                        ))}
                      </div>
                      <svg className="spectral-line" viewBox="0 0 1000 100">
                        <path
                          d={generatePath(spectralGraph.wavelengths, spectralGraph.intensities)}
                          fill="none"
                          stroke="url(#spectralGradient)"
                          strokeWidth="2"
                        />
                        <defs>
                          <linearGradient id="spectralGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#9D4EDD" />
                            <stop offset="50%" stopColor="#00D4FF" />
                            <stop offset="100%" stopColor="#9D4EDD" />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                  </div>
                  <div className="graph-x-axis">
                    <span>380 nm</span>
                    <span>540 nm</span>
                    <span>700 nm</span>
                  </div>
                </div>
                
                {/* Spectral Lines */}
                <div className="spectral-lines">
                  <h5>Líneas Espectrales Principales</h5>
                  <div className="lines-list">
                    {getSpectralLines().map((line, index) => (
                      <div key={index} className="spectral-line-item">
                        <div className="line-wavelength">{line.wavelength.toFixed(2)} nm</div>
                        <div className="line-element">{line.element}</div>
                        <div className="line-name">{line.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Description */}
            {starData.description && (
              <div className="description-section">
                <h4>Información Científica</h4>
                <p>{starData.description}</p>
                
                {starData.apisUsed && starData.apisUsed.length > 0 && (
                  <div className="apis-used">
                    <strong>Fuente de datos:</strong>
                    <div className="apis-list">
                      {starData.apisUsed.map((api, index) => (
                        <span key={index} className="api-tag">
                          <Database size={12} />
                          {api}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Recent Searches */}
        {recentSearches.length > 0 && (
          <div className="recent-searches">
            <h4>
              <Search size={18} />
              Búsquedas Recientes
            </h4>
            <div className="recent-list">
              {recentSearches.map((search, index) => (
                <button
                  key={index}
                  className="recent-item"
                  onClick={() => handleStarClick(search)}
                >
                  <Star size={14} />
                  {search}
                  <span className="database-indicator">
                    <Database size={10} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Call to Action */}
        <div className="cta-section">
          <div className="cta-content">
            <h4>¿Quieres explorar más estrellas?</h4>
            <p>
              Nuestra base de datos contiene información detallada de 100 estrellas 
              diferentes. Prueba buscando diferentes nombres o visita nuestra sección 
              de catálogo completo.
            </p>
            <div className="cta-actions">
              <button 
                onClick={() => handleStarClick('Sirius')}
                className="cta-button"
              >
                <Star size={18} />
                Probar con Sirius
              </button>
              <button 
                onClick={() => handleStarClick('Vega')}
                className="cta-button secondary"
              >
                <Star size={18} />
                Probar con Vega
              </button>
              <a 
                href="/database"
                className="cta-button outline"
              >
                <Database size={18} />
                Ver catálogo completo
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Helper functions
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

function getElementColor(element: string): string {
  const colors: Record<string, string> = {
    'hydrogen': '#00D4FF',
    'helium': '#9D4EDD',
    'iron': '#FF6B35',
    'calcium': '#FFD700',
    'magnesium': '#4CAF50',
    'silicon': '#2196F3',
    'oxygen': '#FF4081',
    'carbon': '#795548',
    'others': '#9E9E9E'
  };
  return colors[element.toLowerCase()] || '#00D4FF';
}

function generatePath(wavelengths: number[], intensities: number[]): string {
  if (wavelengths.length === 0 || intensities.length === 0) return '';
  
  const maxWavelength = Math.max(...wavelengths);
  const minWavelength = Math.min(...wavelengths);
  const rangeWavelength = maxWavelength - minWavelength;
  
  const maxIntensity = Math.max(...intensities);
  const minIntensity = Math.min(...intensities);
  const rangeIntensity = maxIntensity - minIntensity;
  
  if (rangeWavelength === 0 || rangeIntensity === 0) return '';
  
  let path = `M 0 ${100 - ((intensities[0] - minIntensity) / rangeIntensity) * 100}`;
  
  for (let i = 1; i < wavelengths.length; i++) {
    const x = ((wavelengths[i] - minWavelength) / rangeWavelength) * 1000;
    const y = 100 - ((intensities[i] - minIntensity) / rangeIntensity) * 100;
    path += ` L ${x} ${y}`;
  }
  
  return path;
}

// Líneas espectrales locales (sin importar de API)
const SPECTRAL_LINES = {
  'H': [
    { wavelength: 656.28, name: 'Hα', intensity: 100, element: 'Hidrógeno' },
    { wavelength: 486.13, name: 'Hβ', intensity: 80, element: 'Hidrógeno' },
    { wavelength: 434.05, name: 'Hγ', intensity: 60, element: 'Hidrógeno' },
    { wavelength: 410.17, name: 'Hδ', intensity: 40, element: 'Hidrógeno' }
  ],
  'He': [
    { wavelength: 587.56, name: 'He I', intensity: 70, element: 'Helio' },
    { wavelength: 447.15, name: 'He I', intensity: 50, element: 'Helio' },
    { wavelength: 388.86, name: 'He I', intensity: 30, element: 'Helio' }
  ],
  'Fe': [
    { wavelength: 430.79, name: 'Fe I', intensity: 65, element: 'Hierro' },
    { wavelength: 438.35, name: 'Fe I', intensity: 45, element: 'Hierro' },
    { wavelength: 404.58, name: 'Fe I', intensity: 35, element: 'Hierro' },
    { wavelength: 372.00, name: 'Fe I', intensity: 25, element: 'Hierro' }
  ],
  'Ca': [
    { wavelength: 393.37, name: 'Ca II K', intensity: 90, element: 'Calcio' },
    { wavelength: 396.85, name: 'Ca II H', intensity: 80, element: 'Calcio' },
    { wavelength: 422.67, name: 'Ca I', intensity: 40, element: 'Calcio' }
  ],
  'Mg': [
    { wavelength: 517.27, name: 'Mg I b', intensity: 75, element: 'Magnesio' },
    { wavelength: 518.36, name: 'Mg I b', intensity: 70, element: 'Magnesio' },
    { wavelength: 552.84, name: 'Mg I', intensity: 30, element: 'Magnesio' }
  ],
  'Na': [
    { wavelength: 589.00, name: 'Na I D₂', intensity: 85, element: 'Sodio' },
    { wavelength: 589.59, name: 'Na I D₁', intensity: 85, element: 'Sodio' }
  ],
  'Si': [
    { wavelength: 634.70, name: 'Si I', intensity: 60, element: 'Silicio' },
    { wavelength: 637.14, name: 'Si I', intensity: 55, element: 'Silicio' }
  ],
  'O': [
    { wavelength: 777.19, name: 'O I', intensity: 70, element: 'Oxígeno' },
    { wavelength: 844.63, name: 'O I', intensity: 50, element: 'Oxígeno' }
  ],
  'C': [
    { wavelength: 505.22, name: 'C I', intensity: 55, element: 'Carbono' },
    { wavelength: 538.03, name: 'C I', intensity: 45, element: 'Carbono' }
  ],
  'Ti': [
    { wavelength: 450.13, name: 'Ti II', intensity: 50, element: 'Titanio' },
    { wavelength: 454.96, name: 'Ti II', intensity: 45, element: 'Titanio' }
  ]
};

// Función para generar espectro simulado
function generateSpectralData(elements: string[], temperature: number) {
  const wavelengths = Array.from({ length: 100 }, (_, i) => 380 + i * 3.2);
  let baseIntensity = 100;
  
  // Ajustar intensidad base por temperatura
  if (temperature > 10000) baseIntensity = 110;
  else if (temperature > 6000) baseIntensity = 100;
  else baseIntensity = 90;
  
  const intensities = wavelengths.map(w => {
    let intensity = baseIntensity;
    
    // Simular líneas de absorción para cada elemento
    elements.forEach(element => {
      const lines = SPECTRAL_LINES[element as keyof typeof SPECTRAL_LINES];
      if (lines) {
        lines.forEach(line => {
          const distance = Math.abs(w - line.wavelength);
          if (distance < 1) {
            intensity -= line.intensity * (1 - distance);
          }
        });
      }
    });
    
    return Math.max(30, intensity);
  });
  
  return { wavelengths, intensities };
}

export default StarSearch;