import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star, Sparkles, Zap, Database, Shield, Cpu } from 'lucide-react';
import { getDatabaseStats } from '../../utils/starDatabase';
import './Hero.css';

const Hero: React.FC = () => {
  const stats = useMemo(() => getDatabaseStats(), []);

  return (
    <section className="hero">
      <div className="stars-background">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="star"
            style={{
              top: `${(i * 37) % 100}%`,
              left: `${(i * 53) % 100}%`,
              animationDelay: `${(i % 5) * 0.9}s`,
              width: `${(i % 3) + 1.5}px`,
              height: `${(i % 3) + 1.5}px`,
            }}
          ></div>
        ))}
      </div>

      <div className="container">
        <div className="hero-content">
          <div className="hero-badge">
            <Zap size={18} />
            <span>Espectroscopía Estelar • Planck, Doppler, NIST &amp; APIs NASA/SIMBAD</span>
          </div>

          <h1 className="hero-title">
            Análisis Espectral
            <span className="gradient-text"> Astrofísico</span>
          </h1>

          <p className="hero-subtitle">
            Plataforma científica de código abierto para analizar espectros ópticos reales (CSV/FITS),
            ajustar curvas de cuerpo negro de Planck, medir velocidades radiales Doppler y anchos equivalentes,
            y consultar catálogos verificados ({stats.total} estrellas locales + NASA Exoplanet Archive y SIMBAD TAP en vivo).
          </p>

          <div className="hero-actions">
            <Link to="/analyzer" className="primary-button">
              <Star size={20} />
              Abrir Analizador
            </Link>
            <Link to="/guide" className="secondary-button">
              <Sparkles size={20} />
              Guía Interactiva
            </Link>
            <Link to="/database" className="secondary-button">
              <Database size={20} />
              Catálogo y H-R
            </Link>
          </div>

          <div className="hero-stats">
            <div className="stat">
              <div className="stat-icon"><Database size={24} /></div>
              <div className="stat-content">
                <h4>{stats.total} + Vivo</h4>
                <p>Catálogo + NASA / SIMBAD</p>
              </div>
            </div>
            <div className="stat">
              <div className="stat-icon"><Cpu size={24} /></div>
              <div className="stat-content">
                <h4>CSV / FITS</h4>
                <p>Ajuste Planck y EW</p>
              </div>
            </div>
            <div className="stat">
              <div className="stat-icon"><Shield size={24} /></div>
              <div className="stat-content">
                <h4>IAU 2015</h4>
                <p>Constantes e incertidumbres</p>
              </div>
            </div>
            <div className="stat">
              <div className="stat-icon"><Sparkles size={24} /></div>
              <div className="stat-content">
                <h4>BSD-3-Clause</h4>
                <p>Software científico abierto</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
