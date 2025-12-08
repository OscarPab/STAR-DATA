import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Star, Database, BookOpen, Search } from 'lucide-react';
import './Header.css';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { name: 'Inicio', path: '/', icon: <Star size={18} /> },
    { name: 'Explorar', path: '#search', icon: <Search size={18} /> },
    { name: 'Catálogo', path: '/database', icon: <Database size={18} /> },
    { name: 'Base de Datos', path: '#database-info', icon: <BookOpen size={18} /> },
    { name: 'Acerca de', path: '/about', icon: <BookOpen size={18} /> },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleNavClick = (path: string, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    
    if (path.startsWith('#')) {
      const element = document.querySelector(path);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setIsMenuOpen(false);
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
              <span className="logo-subtitle">Base de Datos Astronómica</span>
            </div>
          </Link>

          <button 
            className="menu-toggle" 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <ul className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
            {navItems.map((item) => (
              <li key={item.name}>
                {item.path.startsWith('#') ? (
                  <button
                    onClick={(e) => handleNavClick(item.path, e)}
                    className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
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
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;