import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Github, Globe, Database, Heart, ArrowUp, Star, BookOpen, Users, Code } from 'lucide-react';
import { getDatabaseStats } from '../../utils/starDatabase';
import './Footer.css';

const REPO_URL = 'https://github.com/OscarPab/STAR-DATA';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const stats = useMemo(() => getDatabaseStats(), []);

  const navigationLinks = [
    { name: 'Analizador Espectral', url: '/#search', icon: <Star size={14} /> },
    { name: 'Catálogo & Diagrama H-R', url: '/database', icon: <Database size={14} /> },
    { name: 'Fuentes & APIs', url: '/#database-info', icon: <BookOpen size={14} /> },
    { name: 'Acerca del Proyecto', url: '/about', icon: <Users size={14} /> },
  ];

  const projectLinks = [
    { name: 'Repositorio en GitHub', url: REPO_URL, icon: <Github size={16} /> },
    { name: 'Documentación (README)', url: `${REPO_URL}#readme`, icon: <BookOpen size={16} /> },
    { name: 'Reportar un Problema', url: `${REPO_URL}/issues`, icon: <Code size={16} /> },
    { name: 'Cómo Citar (CITATION.cff)', url: `${REPO_URL}/blob/main/CITATION.cff`, icon: <Heart size={16} /> },
  ];

  const technologyStack = [
    'React 18',
    'TypeScript',
    'Vite',
    'Vitest',
    'NASA TAP',
    'SIMBAD TAP',
  ];

  const scientificLinks = [
    { name: 'SIMBAD (CDS)', url: 'https://simbad.cds.unistra.fr/simbad/', icon: <Globe size={14} /> },
    { name: 'NASA Exoplanet Archive', url: 'https://exoplanetarchive.ipac.caltech.edu/', icon: <Globe size={14} /> },
    { name: 'NIST Atomic Spectra DB', url: 'https://physics.nist.gov/PhysRefData/ASD/lines_form.html', icon: <BookOpen size={14} /> },
  ];

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-top">
            <div className="footer-brand">
              <div className="footer-logo">
                <Star size={32} />
                <div>
                  <h3>StarSpectra</h3>
                  <p className="footer-tagline">Espectroscopía Estelar Computacional</p>
                </div>
              </div>
              <p className="footer-description">
                Software científico de código abierto bajo licencia BSD-3-Clause con {stats.total} estrellas
                curadas, importación CSV/FITS y consultas en vivo a NASA Exoplanet Archive y SIMBAD TAP.
              </p>
              <div className="footer-stats">
                <div className="footer-stat">
                  <Database size={16} />
                  <span>{stats.total} estrellas curadas</span>
                </div>
                <div className="footer-stat">
                  <Globe size={16} />
                  <span>NASA &amp; SIMBAD TAP</span>
                </div>
                <div className="footer-stat">
                  <BookOpen size={16} />
                  <span>BSD-3-Clause</span>
                </div>
              </div>
            </div>

            <div className="footer-links">
              <div className="links-section">
                <h4><Database size={18} /> Navegación</h4>
                <ul>
                  {navigationLinks.map((link) => (
                    <li key={link.name}>
                      <Link to={link.url} className="footer-link">
                        {link.icon}
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="links-section">
                <h4><Code size={18} /> Proyecto</h4>
                <ul>
                  {projectLinks.map((link) => (
                    <li key={link.name}>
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
                <h4><BookOpen size={18} /> Recursos Científicos</h4>
                <ul>
                  {scientificLinks.map((link) => (
                    <li key={link.name}>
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
                <h4><Github size={18} /> Stack</h4>
                <div className="tech-stack">
                  {technologyStack.map((tech) => (
                    <span key={tech} className="tech-tag">{tech}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <div className="copyright">
              <p>
                © {currentYear} Oscar Pablo Morales Zúñiga (BUAP / UVEG) — StarSpectra. Distribuido bajo licencia{' '}
                <a href={`${REPO_URL}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer" style={{ color: '#38bdf8' }}>
                  BSD-3-Clause
                </a>
                .
              </p>
              <p className="disclaimer">
                Uso libre con atribución obligatoria. Datos astronómicos provenientes de IAU 2015,
                Gaia DR3, SIMBAD (CDS), NASA Exoplanet Archive y NIST ASD.
              </p>
            </div>

            <div className="footer-actions">
              <button
                type="button"
                className="footer-button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                <ArrowUp size={18} />
                Volver arriba
              </button>
              <div className="social-links">
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub StarSpectra"
                  className="social-icon"
                >
                  <Github size={18} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
