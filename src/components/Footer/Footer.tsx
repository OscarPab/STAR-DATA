import React from 'react';
import { Github, Globe, Mail, ExternalLink, Database, Heart, ArrowUp, Star, BookOpen, Users, Code, Shield } from 'lucide-react'; // AÑADÍ Shield aquí
import './Footer.css';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const navigationLinks = [
    { name: 'Catálogo de Estrellas', url: '/database', icon: <Database size={14} /> },
    { name: 'Cómo Funciona', url: '#database-info', icon: <BookOpen size={14} /> },
    { name: 'Sobre el Proyecto', url: '/about', icon: <Users size={14} /> },
    { name: 'Buscador', url: '#search', icon: <Star size={14} /> },
  ];

  const projectLinks = [
    { name: 'Código Fuente', url: 'https://github.com', icon: <Github size={16} /> },
    { name: 'Documentación', url: '#', icon: <BookOpen size={16} /> },
    { name: 'Reportar Error', url: '#', icon: <Mail size={16} /> },
    { name: 'Sugerencias', url: '#', icon: <Heart size={16} /> },
  ];

  const technologyStack = [
    'React 18',
    'TypeScript',
    'Vite',
    'Base de Datos Local',
    'CSS3',
    'Lucide Icons'
  ];

  const educationalLinks = [
    { name: 'NASA Education', url: 'https://www.nasa.gov/education', icon: <Globe size={14} /> },
    { name: 'ESA Education', url: 'https://www.esa.int/Education', icon: <Globe size={14} /> },
    { name: 'Astronomy Resources', url: 'https://astronomy.com', icon: <BookOpen size={14} /> },
  ];

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          
          {/* Top Section */}
          <div className="footer-top">
            <div className="footer-brand">
              <div className="footer-logo">
                <Star size={32} />
                <div>
                  <h3>StarSpectra</h3>
                  <p className="footer-tagline">Base de Datos Astronómica Educativa</p>
                </div>
              </div>
              <p className="footer-description">
                Proyecto educativo con base de datos local de 100 estrellas y 
                datos científicos verificados para aprendizaje y exploración.
                Sin necesidad de conexión a internet.
              </p>
              <div className="footer-stats">
                <div className="footer-stat">
                  <Database size={16} />
                  <span>100 estrellas</span>
                </div>
                <div className="footer-stat">
                  <Star size={16} />
                  <span>15+ elementos</span>
                </div>
                <div className="footer-stat">
                  <BookOpen size={16} />
                  <span>Recurso educativo</span>
                </div>
              </div>
            </div>

            <div className="footer-links">
              <div className="links-section">
                <h4>
                  <Database size={18} />
                  Navegación
                </h4>
                <ul>
                  {navigationLinks.map((link, index) => (
                    <li key={index}>
                      <a 
                        href={link.url} 
                        className="footer-link"
                      >
                        {link.icon}
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="links-section">
                <h4>
                  <Code size={18} />
                  Proyecto
                </h4>
                <ul>
                  {projectLinks.map((link, index) => (
                    <li key={index}>
                      <a 
                        href={link.url} 
                        target={link.url.startsWith('http') ? '_blank' : undefined}
                        rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="footer-link"
                      >
                        {link.icon}
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="links-section">
                <h4>
                  <BookOpen size={18} />
                  Recursos Educativos
                </h4>
                <ul>
                  {educationalLinks.map((link, index) => (
                    <li key={index}>
                      <a 
                        href={link.url} 
                        target="_blank"
                        rel="noopener noreferrer"
                        className="footer-link"
                      >
                        {link.icon}
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="links-section">
                <h4>
                  <Github size={18} />
                  Tecnologías
                </h4>
                <div className="tech-stack">
                  {technologyStack.map((tech, index) => (
                    <span key={index} className="tech-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Database Info Section */}
          <div className="footer-database-info">
            <h4>
              <Database size={20} />
              Sobre Nuestra Base de Datos
            </h4>
            <div className="database-info-grid">
              <div className="db-info-item">
                <div className="db-info-icon">
                  <Star size={24} />
                </div>
                <div className="db-info-content">
                  <h5>100 Estrellas</h5>
                  <p>Desde las más brillantes hasta estrellas especiales</p>
                </div>
              </div>
              <div className="db-info-item">
                <div className="db-info-icon">
                  <BookOpen size={24} />
                </div>
                <div className="db-info-content">
                  <h5>Datos Completos</h5>
                  <p>Temperatura, composición, masa, radio y más</p>
                </div>
              </div>
              <div className="db-info-item">
                <div className="db-info-icon">
                  <Shield size={24} />
                </div>
                <div className="db-info-content">
                  <h5>Información Verificada</h5>
                  <p>Basada en investigaciones científicas reales</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="footer-bottom">
            <div className="copyright">
              <p>
                © {currentYear} StarSpectra Project. Proyecto educativo de código abierto.
              </p>
              <p className="disclaimer">
                Este es un proyecto educativo. Los datos mostrados están basados en 
                información científica pública y se presentan con fines educativos.
              </p>
            </div>

            <div className="footer-actions">
              <button 
                className="footer-button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                <ArrowUp size={18} />
                Volver arriba
              </button>
              <div className="social-links">
                <span>Conéctate:</span>
                <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="social-icon">
                  <Github size={18} />
                </a>
                <a href="mailto:info@example.com" aria-label="Email" className="social-icon">
                  <Mail size={18} />
                </a>
                <a href="#" aria-label="Documentación" className="social-icon">
                  <BookOpen size={18} />
                </a>
              </div>
            </div>
          </div>

          {/* Credits */}
          <div className="footer-credits">
            <p>
              <Heart size={14} className="heart-icon" />
              Hecho para la comunidad educativa y astronómica.
              Diseñado y desarrollado con fines educativos y demostrativos.
              Todos los datos astronómicos provienen de fuentes científicas públicas.
            </p>
          </div>

        </div>
      </div>
    </footer>
  );
};

export default Footer;