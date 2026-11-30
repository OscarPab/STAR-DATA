import React from 'react';
import { Search, Database, LineChart, Atom } from 'lucide-react';
import './HowItWorks.css';

const HowItWorks: React.FC = () => {
  const steps = [
    {
      icon: <Search size={40} />,
      title: '1. Selección o Carga',
      description:
        'Elige una estrella del catálogo verificado, consúltala en vivo en NASA/SIMBAD TAP, o sube tu propio espectro en formato CSV/TSV/FITS 1D.',
    },
    {
      icon: <LineChart size={40} />,
      title: '2. Continuo y Cuerpo Negro',
      description:
        'Se estima el pseudo-continuo y se ajusta la ley de Planck por mínimos cuadrados ponderados para inferir T_eff ± σ y el pico de Wien λ_max.',
    },
    {
      icon: <Atom size={40} />,
      title: '3. Líneas NIST y Doppler',
      description:
        'Se miden centroides observados, anchos equivalentes (EW ± σ_EW), FWHM y velocidad radial relativista v_r contra transiciones NIST ASD.',
    },
    {
      icon: <Database size={40} />,
      title: '4. Parámetros y Exportación',
      description:
        'Se derivan distancia (paralaje), M_V, luminosidad bolométrica y radio (Stefan-Boltzmann) con propagación de errores y exportación CSV/JSON.',
    },
  ];

  return (
    <section className="how-it-works" id="apis">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Pipeline de Análisis Científico</h2>
          <p className="section-subtitle">
            Flujo reproducible desde datos observacionales hasta parámetros astrofísicos con incertidumbres
          </p>
        </div>

        <div className="steps-container">
          {steps.map((step, index) => (
            <div key={step.title} className="step-card">
              <div className="step-number">{index + 1}</div>
              <div className="step-icon">{step.icon}</div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-description">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
