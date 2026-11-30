import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, BookOpen, Database, HelpCircle, ArrowRight } from 'lucide-react';
import Hero from '../components/Hero/Hero';
import InfoSection from '../components/InfoSection/InfoSection';
import HowItWorks from '../components/HowItWorks/HowItWorks';
import AboutDatabase from '../components/AboutDatabase/AboutDatabase';

const MODULE_CARDS = [
  {
    to: '/analyzer',
    title: 'Analizador Espectral',
    badge: 'Laboratorio Interactivo',
    desc: 'Busca en 51 estrellas locales o consulta NASA Exoplanet Archive y SIMBAD en vivo. Sube archivos CSV/FITS y mide Planck, Doppler y líneas NIST.',
    icon: <Activity size={24} />,
    accent: 'linear-gradient(135deg, #6366f1, #06b6d4)',
  },
  {
    to: '/guide',
    title: 'Guía Interactiva',
    badge: 'Modo Presentación',
    desc: 'Aprende espectroscopía paso a paso con diapositivas interactivas, simulador de cuerpo negro de Planck, efecto Doppler y cuestionario.',
    icon: <HelpCircle size={24} />,
    accent: 'linear-gradient(135deg, #a855f7, #ec4899)',
  },
  {
    to: '/database',
    title: 'Catálogo & Diagrama H-R',
    badge: '51 Estrellas Verificadas',
    desc: 'Explora el diagrama Hertzsprung-Russell interactivo, filtra por clase OBAFGKM o enanas blancas y exporta el catálogo en CSV/JSON.',
    icon: <Database size={24} />,
    accent: 'linear-gradient(135deg, #0ea5e9, #10b981)',
  },
  {
    to: '/about',
    title: 'Metodología & Citación',
    badge: 'Ciencia Abierta • DOI',
    desc: 'Consulta las ecuaciones astrofísicas, validación contra espectros HST/STIS CALSPEC, arquitectura y citación oficial en Zenodo.',
    icon: <BookOpen size={24} />,
    accent: 'linear-gradient(135deg, #f59e0b, #ef4444)',
  },
];

const Home: React.FC = () => {
  return (
    <>
      <Hero />

      <section className="home-modules-section" aria-label="Secciones de StarSpectra">
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 className="section-title">Explora StarSpectra por Módulos</h2>
            <p className="section-subtitle" style={{ maxWidth: '640px', margin: '0.5rem auto 0' }}>
              Cada herramienta cuenta con su propia sección dedicada para una navegación rápida y cómoda en teléfono o computadora.
            </p>
          </div>

          <div className="home-modules-grid">
            {MODULE_CARDS.map((card) => (
              <Link key={card.to} to={card.to} className="home-module-card">
                <div className="home-module-top">
                  <span className="home-module-icon" style={{ background: card.accent }}>
                    {card.icon}
                  </span>
                  <span className="home-module-badge">{card.badge}</span>
                </div>
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
                <span className="home-module-cta">
                  Abrir sección <ArrowRight size={16} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <InfoSection />
      <HowItWorks />
      <AboutDatabase />
    </>
  );
};

export default Home;
