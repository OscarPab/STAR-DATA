import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Star, Database, BookOpen, Search, Download, HelpCircle } from 'lucide-react';
import './Header.css';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallPWA = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
    setIsMenuOpen(false);
  };

  const navItems = [
    { name: 'Inicio', path: '/', icon: <Star size={18} /> },
    { name: 'Analizador', path: '/#search', icon: <Search size={18} /> },
    { name: 'Guía', path: '/#guia-didactica', icon: <HelpCircle size={18} /> },
    { name: 'Catálogo & H-R', path: '/database', icon: <Database size={18} /> },
    { name: 'Acerca de', path: '/about', icon: <BookOpen size={18} /> },
  ];

  const isActive = (path: string) => {
    if (path.includes('#')) return false;
    return location.pathname === path;
  };

  const handleAnchorNav = (path: string, e: React.MouseEvent) => {
    e.preventDefault();
    const hash = path.slice(path.indexOf('#'));
    setIsMenuOpen(false);
    if (location.pathname === '/') {
      const element = document.querySelector(hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(path);
    }
  };

  return (
    <header className="header">
      <div className="container">
        <nav className="navbar">
          <Link to="/" className="logo" onClick={() => setIsMenuOpen(false)}>
            <div className="logo-icon">
              <Star size={28} />
            </div>
            <div className="logo-text">
              <span className="logo-title">StarSpectra</span>
              <span className="logo-subtitle">Espectroscopía Estelar • PWA</span>
            </div>
          </Link>

          <button
            type="button"
            className="menu-toggle"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Abrir menú de navegación"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <ul className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
            {navItems.map((item) => (
              <li key={item.name}>
                {item.path.includes('#') ? (
                  <button
                    type="button"
                    onClick={(e) => handleAnchorNav(item.path, e)}
                    className="nav-link"
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {item.name}
                  </button>
                ) : (
                  <Link
                    to={item.path}
                    className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {item.name}
                  </Link>
                )}
              </li>
            ))}

            {installPrompt && (
              <li>
                <button
                  type="button"
                  onClick={handleInstallPWA}
                  className="nav-link"
                  style={{
                    background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                    color: '#ffffff',
                    borderRadius: '999px',
                    padding: '0.45rem 0.95rem',
                  }}
                >
                  <span className="nav-icon"><Download size={16} /></span>
                  Instalar App
                </button>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
