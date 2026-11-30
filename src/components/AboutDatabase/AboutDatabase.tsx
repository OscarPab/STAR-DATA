import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Database, Zap, Shield, Cpu, Star, Search, Globe, Book } from 'lucide-react';
import { getDatabaseStats } from '../../utils/starDatabase';
import './AboutDatabase.css';

const AboutDatabase: React.FC = () => {
  const stats = useMemo(() => getDatabaseStats(), []);

  const features = [
    {
      icon: <Database size={28} />,
      title: 'Catálogo Curado + TAP en Vivo',
      description: `${stats.total} estrellas estándar verificadas en local (incluyendo el Sol) más búsqueda en tiempo real en NASA Exoplanet Archive y SIMBAD.`,
    },
    {
      icon: <Zap size={28} />,
      title: 'Análisis Físico Real',
      description:
        'Ajuste de cuerpo negro de Planck, cálculo de ancho equivalente (EW), velocidad radial Doppler y derivación de radio/luminosidad.',
    },
    {
      icon: <Shield size={28} />,
      title: 'Trazabilidad Bibliográfica',
      description:
        'Cada estrella curada incluye valores numéricos, incertidumbres y citas a publicaciones revisadas por pares.',
    },
    {
      icon: <Cpu size={28} />,
      title: 'Exportación Reproducible',
      description:
        'Descarga espectros en CSV, catálogos filtrados en CSV y reportes completos de ajuste en JSON.',
    },
  ];

  const dataSources = [
    {
      name: 'SIMBAD TAP (CDS Strasbourg)',
      description: 'Consultas ADQL en tiempo real para astrometría, paralaje, fotometría B/V, velocidad radial y tipo espectral.',
      url: 'https://simbad.cds.unistra.fr/simbad/',
    },
    {
      name: 'NASA Exoplanet Archive TAP',
      description: 'Parámetros estelares (T_eff, log g, [Fe/H], R, M) y exoplanetas confirmados desde Caltech/IPAC.',
      url: 'https://exoplanetarchive.ipac.caltech.edu/',
    },
    {
      name: 'NIST Atomic Spectra Database',
      description: 'Longitudes de onda de laboratorio en aire y vacío para líneas ópticas estelares.',
      url: 'https://physics.nist.gov/PhysRefData/ASD/lines_form.html',
    },
    {
      name: 'Gaia DR3 & FGK Benchmarks',
      description: 'Paralajes de alta precisión y estrellas de calibración espectroscópica (Heiter et al. 2015).',
      url: 'https://gea.esac.esa.int/archive/',
    },
  ];

  return (
    <section className="about-database" id="database-info">
      <div className="container">
        <div className="section-header">
          <div className="section-badge">
            <Database size={20} />
            <span>Datos y Fuentes Astronómicas</span>
          </div>
          <h2 className="section-title">Base de Datos y Servicios VO/TAP</h2>
          <p className="section-description">
            StarSpectra combina un catálogo de referencia curado de {stats.total} estrellas con consultas en vivo
            mediante el protocolo estándar TAP (Table Access Protocol) del Observatorio Virtual.
          </p>
        </div>

        <div className="database-features">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>

        <div className="data-sources">
          <h3>
            <Book size={24} />
            Fuentes Científicas Integradas
          </h3>
          <p className="sources-description">
            Servicios y catálogos astronómicos públicos consultados y citados por StarSpectra.
          </p>
          <div className="sources-grid">
            {dataSources.map((source) => (
              <div key={source.name} className="source-card">
                <div className="source-icon"><Globe size={20} /></div>
                <div className="source-content">
                  <h4>{source.name}</h4>
                  <p>{source.description}</p>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="source-link"
                  >
                    Visitar fuente
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="database-stats">
          <div className="stat-item">
            <strong>{stats.total}</strong>
            <span>Estrellas curadas</span>
          </div>
          <div className="stat-item">
            <strong>{stats.spectralClasses}</strong>
            <span>Clases espectrales (O–M, D)</span>
          </div>
          <div className="stat-item">
            <strong>{stats.exoplanetHosts}</strong>
            <span>Anfitrionas de exoplanetas</span>
          </div>
          <div className="stat-item">
            <strong>2 APIs</strong>
            <span>NASA TAP + SIMBAD TAP</span>
          </div>
        </div>

        <div className="database-actions">
          <Link to="/database" className="database-button primary">
            <Database size={18} />
            Explorar Catálogo y Diagrama H-R
          </Link>
          <a href="#search" className="database-button secondary">
            <Search size={18} />
            Abrir Analizador Espectral
          </a>
        </div>
      </div>
    </section>
  );
};

export default AboutDatabase;
