import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Star,
  Database,
  BookOpen,
  Activity,
  Download,
  HelpCircle,
  Home as HomeIcon,
  Share2,
  Check,
} from 'lucide-react';
import './Header.css';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const Header: React.FC = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    setIsDrawerOpen(false);
  }, [location.pathname]);

  const handleInstallPWA = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
    setIsDrawerOpen(false);
  };

  const handleShare = async () => {
    const shareData = {
      title: 'StarSpectra — Análisis Espectral de Estrellas',
      text: 'Explora espectros estelares, cuerpo negro de Planck, efecto Doppler, diagrama H-R y consultas NASA/SIMBAD en vivo.',
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2000);
      }
    } catch {
      // User cancelled share
    }
  };

  const navItems = [
    { name: 'Inicio', shortName: 'Inicio', path: '/', icon: <HomeIcon size={18} /> },
    { name: 'Analizador', shortName: 'Analizar', path: '/analyzer', icon: <Activity size={18} /> },
    { name: 'Guía', shortName: 'Guía', path: '/guide', icon: <HelpCircle size={18} /> },
    { name: 'Catálogo & H-R', shortName: 'Catálogo', path: '/database', icon: <Database size={18} /> },
    { name: 'Acerca de', shortName: 'Acerca', path: '/about', icon: <BookOpen size={18} /> },
  ];

  const mobilePrimaryItems = navItems.slice(0, 4);

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      <header className="header">
        <div className="container">
          <nav className="navbar" aria-label="Navegación principal">
            <Link to="/" className="logo">
              <div className="logo-icon">
                <Star size={24} />
              </div>
              <div className="logo-text">
                <span className="logo-title">StarSpectra</span>
                <span className="logo-subtitle">Espectroscopía Estelar • PWA</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <ul className="nav-links">
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {item.name}
                  </Link>
                </li>
              ))}

              {installPrompt && (
                <li>
                  <button
                    type="button"
                    onClick={handleInstallPWA}
                    className="nav-link nav-install-btn"
                  >
                    <span className="nav-icon">
                      <Download size={16} />
                    </span>
                    Instalar App
                  </button>
                </li>
              )}
            </ul>

            {/* Mobile top-right lightweight share button (no top hamburger) */}
            <div className="mobile-top-actions">
              <button
                type="button"
                className="mobile-share-btn"
                onClick={handleShare}
                aria-label="Compartir StarSpectra"
                title="Compartir"
              >
                {copiedShare ? <Check size={18} /> : <Share2 size={18} />}
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Bottom Sheet Backdrop */}
      {isDrawerOpen && (
        <div
          className="mobile-sheet-backdrop"
          onClick={() => setIsDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Bottom Sheet Menu (opens upwards from the bottom bar) */}
      <div
        className={`mobile-bottom-sheet ${isDrawerOpen ? 'open' : ''}`}
        role="dialog"
        aria-label="Menú completo de navegación"
        aria-hidden={!isDrawerOpen}
      >
        <div className="mobile-sheet-handle" />
        <div className="mobile-sheet-header">
          <div>
            <strong>Navegación StarSpectra</strong>
            <span>Todas las secciones de la plataforma</span>
          </div>
          <button
            type="button"
            className="mobile-sheet-close"
            onClick={() => setIsDrawerOpen(false)}
            aria-label="Cerrar menú"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mobile-sheet-grid">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`mobile-sheet-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => setIsDrawerOpen(false)}
            >
              <span className="mobile-sheet-icon">{item.icon}</span>
              <span>{item.name}</span>
            </Link>
          ))}
        </div>

        <div className="mobile-sheet-actions">
          <button type="button" className="mobile-sheet-action-btn" onClick={handleShare}>
            {copiedShare ? <Check size={17} /> : <Share2 size={17} />}
            <span>{copiedShare ? 'Enlace copiado' : 'Compartir página'}</span>
          </button>

          {installPrompt && (
            <button
              type="button"
              className="mobile-sheet-action-btn primary"
              onClick={handleInstallPWA}
            >
              <Download size={17} />
              <span>Instalar App (PWA)</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (thumb-friendly, hamburger at bottom) */}
      <nav className="mobile-bottom-nav" aria-label="Navegación móvil inferior">
        {mobilePrimaryItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`bottom-nav-item ${isActive(item.path) ? 'active' : ''}`}
          >
            <span className="bottom-nav-icon">{item.icon}</span>
            <span className="bottom-nav-label">{item.shortName}</span>
          </Link>
        ))}

        <button
          type="button"
          className={`bottom-nav-item bottom-nav-menu-btn ${isDrawerOpen ? 'active' : ''}`}
          onClick={() => setIsDrawerOpen((prev) => !prev)}
          aria-expanded={isDrawerOpen}
          aria-label={isDrawerOpen ? 'Cerrar menú inferior' : 'Abrir menú inferior'}
        >
          <span className="bottom-nav-icon">
            {isDrawerOpen ? <X size={19} /> : <Menu size={19} />}
          </span>
          <span className="bottom-nav-label">Menú</span>
        </button>
      </nav>
    </>
  );
};

export default Header;
