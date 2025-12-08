import React from 'react';
import { BookOpen, Code, Database, Cpu, Cloud, Shield, Users, Target } from 'lucide-react';
import './About.css';

const About: React.FC = () => {
  const features = [
    {
      icon: <Database size={28} />,
      title: 'Datos Científicos Reales',
      description: 'Conectado directamente a bases de datos astronómicas como SIMBAD, NASA MAST y SDSS para obtener información actualizada y verificada.'
    },
    {
      icon: <Cpu size={28} />,
      title: 'Análisis en Tiempo Real',
      description: 'Procesamiento de espectros estelares utilizando algoritmos que simulan el análisis científico real de datos astronómicos.'
    },
    {
      icon: <Cloud size={28} />,
      title: 'APIs Astronómicas',
      description: 'Integración con múltiples APIs de astronomía para acceder a datos de telescopios espaciales y observatorios terrestres.'
    },
    {
      icon: <Shield size={28} />,
      title: 'Verificación Científica',
      description: 'Todos los datos mostrados están basados en investigaciones astronómicas reales y publicaciones científicas revisadas por pares.'
    }
  ];

  const learningResources = [
    {
      title: 'Espectroscopía 101',
      description: 'Introducción a los fundamentos de la espectroscopía astronómica',
      link: 'https://webbtelescope.org/contents/articles/spectroscopy-101',
      level: 'Principiante'
    },
    {
      title: 'Clasificación Estelar',
      description: 'Comprende el sistema de clasificación OBAFGKM',
      link: 'https://en.wikipedia.org/wiki/Stellar_classification',
      level: 'Intermedio'
    },
    {
      title: 'APIs Astronómicas',
      description: 'Guía para usar APIs de datos astronómicos',
      link: 'https://astroquery.readthedocs.io/',
      level: 'Avanzado'
    },
    {
      title: 'Datos del Sloan Survey',
      description: 'Acceso y análisis de datos del SDSS',
      link: 'https://www.sdss.org/dr17/',
      level: 'Intermedio'
    }
  ];

  return (
    <div className="about-page">
      <div className="container">
        {/* Hero Section */}
        <div className="about-hero">
          <div className="about-badge">
            <BookOpen size={20} />
            <span>Recurso Educativo</span>
          </div>
          <h1 className="about-title">Sobre StarSpectra</h1>
          <p className="about-subtitle">
            Un proyecto educativo que conecta la astronomía con la tecnología web moderna
          </p>
        </div>

        {/* Mission */}
        <section className="mission-section">
          <div className="mission-content">
            <h2>Nuestra Misión</h2>
            <p>
              StarSpectra nace con el objetivo de hacer accesible la espectroscopía astronómica 
              a estudiantes, educadores y entusiastas del espacio. Utilizando tecnologías web modernas 
              y conectándonos a APIs astronómicas reales, creamos una experiencia interactiva que 
              demuestra cómo los científicos analizan la composición química de las estrellas.
            </p>
            <div className="mission-stats">
              <div className="stat">
                <Target size={24} />
                <div>
                  <h3>Precisión Científica</h3>
                  <p>Datos basados en investigaciones reales</p>
                </div>
              </div>
              <div className="stat">
                <Users size={24} />
                <div>
                  <h3>Accesibilidad</h3>
                  <p>Interfaz intuitiva para todos los niveles</p>
                </div>
              </div>
              <div className="stat">
                <Code size={24} />
                <div>
                  <h3>Tecnología Moderna</h3>
                  <p>Stack tecnológico actualizado</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="features-section">
          <h2>Características Principales</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">
                  {feature.icon}
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It's Made */}
        <section className="tech-section">
          <h2>Cómo Está Hecho</h2>
          <div className="tech-stack">
            <div className="tech-category">
              <h3>Frontend</h3>
              <div className="tech-tags">
                <span className="tech-tag">React 18</span>
                <span className="tech-tag">TypeScript</span>
                <span className="tech-tag">Vite</span>
                <span className="tech-tag">CSS Modules</span>
              </div>
            </div>
            <div className="tech-category">
              <h3>APIs y Datos</h3>
              <div className="tech-tags">
                <span className="tech-tag">NASA MAST</span>
                <span className="tech-tag">SIMBAD</span>
                <span className="tech-tag">SDSS</span>
                <span className="tech-tag">Axios</span>
              </div>
            </div>
            <div className="tech-category">
              <h3>Características</h3>
              <div className="tech-tags">
                <span className="tech-tag">Responsive Design</span>
                <span className="tech-tag">Gráficos SVG</span>
                <span className="tech-tag">Animaciones CSS</span>
                <span className="tech-tag">SEO Optimizado</span>
              </div>
            </div>
          </div>
        </section>

        {/* Learning Resources */}
        <section className="resources-section">
          <h2>Recursos para Aprender</h2>
          <p className="section-description">
            Amplía tu conocimiento con estos recursos educativos recomendados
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
                    <path d="M14 5l7 7-7 7M5 12h16"/>
                  </svg>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Call to Action */}
        <section className="cta-section">
          <div className="cta-content">
            <h2>¿Listo para Explorar?</h2>
            <p>
              Comienza tu viaje por el cosmos analizando estrellas reales con datos científicos.
              Perfecto para clases, proyectos de investigación o simplemente por curiosidad.
            </p>
            <a href="/" className="cta-button">
              <Cloud size={20} />
              Comenzar Exploración
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;