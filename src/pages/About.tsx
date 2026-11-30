import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Code, Database, Cpu, Cloud, Shield, Users, Target } from 'lucide-react';
import './About.css';

const About: React.FC = () => {
  const features = [
    {
      icon: <Database size={28} />,
      title: 'Catálogo Curado + APIs TAP Reales',
      description:
        'Combina estrellas estándar verificadas (Sol IAU 2015, Gaia FGK Benchmark Stars) con consultas ADQL en tiempo real a NASA Exoplanet Archive TAP y SIMBAD TAP (CDS Strasbourg).',
    },
    {
      icon: <Cpu size={28} />,
      title: 'Motor Astrofísico Verificado',
      description:
        'Ajuste de cuerpo negro de Planck por mínimos cuadrados ponderados, ley de Wien, perfiles Voigt, ancho equivalente (EW), efecto Doppler relativista y propagación de incertidumbres.',
    },
    {
      icon: <Cloud size={28} />,
      title: 'Importación de Espectros Reales',
      description:
        'Carga directa en el navegador de espectros 1D en formato CSV, TSV, ASCII tabular y FITS 1D (IEEE float32/float64) con conversión automática de Ångströms a nanómetros.',
    },
    {
      icon: <Shield size={28} />,
      title: 'Reproducibilidad y Ciencia Abierta',
      description:
        'Suite de pruebas automatizadas con validación física contra estrellas de referencia, exportación JSON/CSV, licencia OSI BSD-3-Clause y metadatos de citación CITATION.cff.',
    },
  ];

  const learningResources = [
    {
      title: 'NIST Atomic Spectra Database',
      description: 'Base de datos de referencia para longitudes de onda de transiciones atómicas',
      link: 'https://physics.nist.gov/PhysRefData/ASD/lines_form.html',
      level: 'Referencia',
    },
    {
      title: 'SIMBAD Astronomical Database (CDS)',
      description: 'Identificadores, astrometría, tipos espectrales y bibliografía estelar',
      link: 'https://simbad.cds.unistra.fr/simbad/',
      level: 'Catálogo',
    },
    {
      title: 'NASA Exoplanet Archive',
      description: 'Parámetros estelares y planetarios vía servicio TAP de Caltech/IPAC',
      link: 'https://exoplanetarchive.ipac.caltech.edu/',
      level: 'API TAP',
    },
    {
      title: 'Gaia Archive (ESA)',
      description: 'Astrometría y espectrofotometría de alta precisión de Gaia DR3',
      link: 'https://gea.esac.esa.int/archive/',
      level: 'Astrometría',
    },
  ];

  return (
    <div className="about-page">
      <div className="container">
        <div className="about-hero">
          <div className="about-badge">
            <BookOpen size={20} />
            <span>Software Científico de Código Abierto</span>
          </div>
          <h1 className="about-title">Sobre StarSpectra</h1>
          <p className="about-subtitle">
            Plataforma web y biblioteca computacional en TypeScript para espectroscopía estelar y cálculo de parámetros astrofísicos
          </p>
        </div>

        <section className="mission-section">
          <div className="mission-content">
            <h2>Propósito Científico</h2>
            <p>
              StarSpectra ofrece un entorno ligero, reproducible y sin instalación para inspeccionar espectros
              ópticos estelares, ajustar temperaturas efectivas de cuerpo negro, medir líneas de absorción
              (ancho equivalente y desplazamiento Doppler) y derivar propiedades físicas fundamentales mediante
              las relaciones de Stefan-Boltzmann y correcciones bolométricas calibradas.
            </p>
            <div className="mission-stats">
              <div className="stat">
                <Target size={24} />
                <div>
                  <h3>Validez Física</h3>
                  <p>Constantes CODATA 2018 / IAU 2015 B3</p>
                </div>
              </div>
              <div className="stat">
                <Users size={24} />
                <div>
                  <h3>Acceso Inmediato</h3>
                  <p>Ejecución 100% cliente + APIs VO/TAP</p>
                </div>
              </div>
              <div className="stat">
                <Code size={24} />
                <div>
                  <h3>Licencia BSD-3-Clause</h3>
                  <p>Uso abierto con atribución al autor</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="features-section">
          <h2>Capacidades Principales</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="tech-section">
          <h2>Arquitectura y Estándares</h2>
          <div className="tech-stack">
            <div className="tech-category">
              <h3>Núcleo Científico</h3>
              <div className="tech-tags">
                <span className="tech-tag">TypeScript Estricto</span>
                <span className="tech-tag">Planck / Wien / Voigt</span>
                <span className="tech-tag">Parser FITS 1D &amp; CSV</span>
                <span className="tech-tag">Vitest Validation</span>
              </div>
            </div>
            <div className="tech-category">
              <h3>Servicios Astronómicos</h3>
              <div className="tech-tags">
                <span className="tech-tag">NASA Exoplanet TAP</span>
                <span className="tech-tag">SIMBAD TAP (CDS)</span>
                <span className="tech-tag">NIST ASD</span>
                <span className="tech-tag">Gaia FGK Benchmarks</span>
              </div>
            </div>
            <div className="tech-category">
              <h3>Frontend &amp; Despliegue</h3>
              <div className="tech-tags">
                <span className="tech-tag">React 18</span>
                <span className="tech-tag">Vite</span>
                <span className="tech-tag">SVG Interactivo</span>
                <span className="tech-tag">Vercel</span>
              </div>
            </div>
          </div>
        </section>

        <section className="resources-section">
          <h2>Fuentes y Catálogos de Referencia</h2>
          <p className="section-description">
            Archivos y servicios astronómicos citados e integrados en StarSpectra
          </p>
          <div className="resources-grid">
            {learningResources.map((resource, index) => (
              <a
                key={index}
                href={resource.link}
                target="_blank"
                rel="noopener noreferrer"
                className="resource-card"
              >
                <div className="resource-header">
                  <h3>{resource.title}</h3>
                  <span className="resource-level">{resource.level}</span>
                </div>
                <p>{resource.description}</p>
                <div className="resource-link">
                  <span>Abrir recurso</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M14 5l7 7-7 7M5 12h16" />
                  </svg>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="cta-section">
          <div className="cta-content">
            <h2>Cómo Citar StarSpectra</h2>
            <p>
              Si utilizas StarSpectra en investigación, docencia o software derivado, por favor cita el repositorio
              y conserva el aviso de licencia BSD-3-Clause (consulta <code>CITATION.cff</code> en GitHub).
            </p>
            <Link to="/#search" className="cta-button">
              <Cloud size={20} />
              Ir al Analizador Espectral
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;
