import React from 'react';
import { Star, Sparkles, Zap, Database, Shield, Cpu } from 'lucide-react';
import './Hero.css';

const Hero: React.FC = () => {
  return (
    <section className="hero">
      <div className="stars-background">
        {[...Array(20)].map((_, i) => (
          <div 
            key={i} 
            className="star" 
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              width: `${Math.random() * 3 + 1}px`,
              height: `${Math.random() * 3 + 1}px`
            }}
          ></div>
        ))}
      </div>
      
      <div className="container">
        <div className="hero-content">
          <div className="hero-badge">
            <Zap size={18} />
            <span>Base de Datos Local de 100 Estrellas</span>
          </div>
          
          <h1 className="hero-title">
            Datos Astronómicos
            <span className="gradient-text"> Verificados</span>
          </h1>
          
          <p className="hero-subtitle">
            Explora nuestra base de datos local con información científica completa 
            de 100 estrellas diferentes. Temperatura, composición química, 
            tipo espectral y datos astrométricos.
          </p>
          
          <div className="hero-actions">
            <a href="#search" className="primary-button">
              <Star size={20} />
              Buscar Estrella
            </a>
            <a href="/database" className="secondary-button">
              <Database size={20} />
              Ver Catálogo Completo
            </a>
          </div>
          
          <div className="hero-stats">
            <div className="stat">
              <div className="stat-icon">
                <Database size={24} />
              </div>
              <div className="stat-content">
                <h4>+100</h4>
                <p>Estrellas en catálogo</p>
              </div>
            </div>
            <div className="stat">
              <div className="stat-icon">
                <Cpu size={24} />
              </div>
              <div className="stat-content">
                <h4>Sin Internet</h4>
                <p>Datos locales</p>
              </div>
            </div>
            <div className="stat">
              <div className="stat-icon">
                <Shield size={24} />
              </div>
              <div className="stat-content">
                <h4>Datos Científicos</h4>
                <p>Información verificada</p>
              </div>
            </div>
            <div className="stat">
              <div className="stat-icon">
                <Sparkles size={24} />
              </div>
              <div className="stat-content">
                <h4>Composición</h4>
                <p>Análisis químico detallado</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;