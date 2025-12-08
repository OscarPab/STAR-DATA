import React from 'react';
import { Database, Zap, Shield, Cpu, Star, Users, BookOpen, Search, BarChart3, Heart, Globe, Award, Book } from 'lucide-react';
import './AboutDatabase.css';

const AboutDatabase: React.FC = () => {
  const features = [
    {
      icon: <Database size={28} />,
      title: 'Base de Datos Completa',
      description: '100 estrellas con datos detallados de composición química, parámetros físicos y astrométricos'
    },
    {
      icon: <Zap size={28} />,
      title: 'Acceso Instantáneo',
      description: 'Todos los datos almacenados localmente, sin necesidad de conexión a internet'
    },
    {
      icon: <Shield size={28} />,
      title: 'Datos Verificados',
      description: 'Información científica basada en investigaciones astronómicas reales'
    },
    {
      icon: <Cpu size={28} />,
      title: 'Múltiples Parámetros',
      description: 'Temperatura, masa, radio, luminosidad, edad y abundancias químicas'
    }
  ];

  const starExamples = [
    { name: 'Sirius', type: 'A1V', temperature: '9,940 K', features: 'Binaria con enana blanca' },
    { name: 'Betelgeuse', type: 'M1I', temperature: '3,500 K', features: 'Supergigante roja' },
    { name: 'Vega', type: 'A0V', temperature: '9,600 K', features: 'Estrella de referencia' },
    { name: 'Rigel', type: 'B8Ia', temperature: '12,100 K', features: 'Supergigante azul' },
    { name: 'Arcturus', type: 'K1.5III', temperature: '4,286 K', features: 'Gigante naranja' },
    { name: 'Procyon', type: 'F5IV-V', temperature: '6,530 K', features: 'Subgigante binaria' }
  ];

  const dataSources = [
    {
      name: 'SIMBAD Astronomical Database',
      description: 'Base de datos astronómica del Centro de Datos Astronómicos de Estrasburgo',
      url: 'http://simbad.u-strasbg.fr'
    },
    {
      name: 'NASA Exoplanet Archive',
      description: 'Archivo de exoplanetas de la NASA en Caltech',
      url: 'https://exoplanetarchive.ipac.caltech.edu'
    },
    {
      name: 'Hipparcos Catalogue',
      description: 'Catálogo de satélite astrométrico de la Agencia Espacial Europea',
      url: 'https://www.cosmos.esa.int/web/hipparcos'
    },
    {
      name: 'GAIA Data Release',
      description: 'Misión astrométrica de la Agencia Espacial Europea',
      url: 'https://www.cosmos.esa.int/web/gaia'
    }
  ];

  const acknowledgments = [
    {
      name: 'Comunidad Astronómica',
      description: 'Astrónomos profesionales y aficionados que comparten datos'
    },
    {
      name: 'Agencias Espaciales',
      description: 'NASA, ESA y otras agencias por sus misiones científicas'
    },
    {
      name: 'Investigadores',
      description: 'Científicos cuyas publicaciones hacen posible esta base de datos'
    },
    {
      name: 'Educadores',
      description: 'Profesores que inspiran a nuevas generaciones de científicos'
    }
  ];

  return (
    <section className="about-database" id="database-info">
      <div className="container">
        <div className="section-header">
          <div className="section-badge">
            <Database size={20} />
            <span>Base de Datos StarSpectra</span>
          </div>
          <h2 className="section-title">Explora Nuestra Colección de Estrellas</h2>
          <p className="section-description">
            StarSpectra incluye una base de datos local con información científica completa 
            de 100 estrellas diferentes, perfecta para estudiantes, educadores y 
            entusiastas de la astronomía.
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

        <div className="star-examples">
          <h3>Ejemplos de Estrellas Disponibles</h3>
          <div className="examples-grid">
            {starExamples.map((star, index) => (
              <div key={index} className="example-card">
                <div className="star-header">
                  <Star size={20} />
                  <h4>{star.name}</h4>
                </div>
                <div className="star-details">
                  <div className="detail-item">
                    <span className="label">Tipo:</span>
                    <span className="value">{star.type}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Temp:</span>
                    <span className="value">{star.temperature}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Característica:</span>
                    <span className="value">{star.features}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Nueva Sección: Fuentes de Datos */}
        <div className="data-sources">
          <h3>
            <Book size={24} />
            Fuentes Científicas
          </h3>
          <p className="sources-description">
            Los datos presentados provienen de investigaciones astronómicas verificadas 
            y catálogos científicos públicos.
          </p>
          <div className="sources-grid">
            {dataSources.map((source, index) => (
              <div key={index} className="source-card">
                <div className="source-icon">
                  <Globe size={20} />
                </div>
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

        {/* Nueva Sección: Agradecimientos */}
        <div className="acknowledgments">
          <h3>
            <Heart size={24} />
            Agradecimientos
          </h3>
          <p className="ack-description">
            Este proyecto educativo es posible gracias a la dedicación de muchas personas 
            e instituciones que hacen la ciencia accesible para todos.
          </p>
          <div className="ack-grid">
            {acknowledgments.map((ack, index) => (
              <div key={index} className="ack-card">
                <div className="ack-icon">
                  <Award size={20} />
                </div>
                <div className="ack-content">
                  <h4>{ack.name}</h4>
                  <p>{ack.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="educational-info">
          <div className="edu-card">
            <BookOpen size={24} />
            <h3>Recurso Educativo</h3>
            <p>Perfecto para clases de astronomía, proyectos de investigación y aprendizaje autodirigido.</p>
          </div>
          <div className="edu-card">
            <Users size={24} />
            <h3>Para Todos los Niveles</h3>
            <p>Interfaz intuitiva diseñada para principiantes y contenido detallado para avanzados.</p>
          </div>
          <div className="edu-card">
            <BarChart3 size={24} />
            <h3>Datos Visualizados</h3>
            <p>Gráficos y visualizaciones que hacen los datos científicos accesibles y comprensibles.</p>
          </div>
        </div>

        <div className="database-stats">
          <div className="stat-item">
            <strong>100</strong>
            <span>Estrellas en catálogo</span>
          </div>
          <div className="stat-item">
            <strong>7</strong>
            <span>Tipos espectrales</span>
          </div>
          <div className="stat-item">
            <strong>15+</strong>
            <span>Elementos químicos</span>
          </div>
          <div className="stat-item">
            <strong>10+</strong>
            <span>Parámetros por estrella</span>
          </div>
        </div>

        <div className="database-actions">
          <a 
            href="/database" 
            className="database-button primary"
          >
            <Database size={18} />
            Explorar Base de Datos
          </a>
          <a 
            href="#search" 
            className="database-button secondary"
          >
            <Search size={18} />
            Buscar Estrella
          </a>
        </div>
      </div>
    </section>
  );
};

export default AboutDatabase;