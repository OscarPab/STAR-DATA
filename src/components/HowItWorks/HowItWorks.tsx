import React from 'react';
import { Search, Database, LineChart, Atom, Download, Cloud, Cpu, Eye } from 'lucide-react';
import './HowItWorks.css';

const HowItWorks: React.FC = () => {
  const steps = [
    {
      icon: <Search size={40} />,
      title: "Consulta Local",
      description: "Todos los datos están almacenados localmente en nuestra base de datos para acceso instantáneo."
    },
    {
      icon: <Database size={40} />,
      title: "Base de Datos Científica",
      description: "100 estrellas con información completa: temperatura, masa, radio, luminosidad y composición química."
    },
    {
      icon: <LineChart size={40} />,
      title: "Análisis Espectral",
      description: "Cada estrella incluye datos de composición química basados en estudios astronómicos reales."
    },
    {
      icon: <Atom size={40} />,
      title: "Identificación de Elementos",
      description: "Información detallada de elementos químicos detectados en cada estrella."
    }
  ];

  const dataFeatures = [
    { 
      name: 'Datos Astrométricos', 
      description: 'Coordenadas, distancia, magnitud y movimiento propio.' 
    },
    { 
      name: 'Parámetros Físicos', 
      description: 'Temperatura, masa, radio, luminosidad y edad estimada.' 
    },
    { 
      name: 'Composición Química', 
      description: 'Abundancias de elementos desde Hidrógeno hasta Hierro.' 
    },
    { 
      name: 'Clasificación', 
      description: 'Tipo espectral, clase de luminosidad y etapa evolutiva.' 
    }
  ];

  return (
    <section className="how-it-works" id="apis">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Cómo Funciona StarSpectra</h2>
          <p className="section-subtitle">
            Una base de datos astronómica completa y accesible sin necesidad de conexión a internet
          </p>
        </div>
        
        <div className="steps-container">
          {steps.map((step, index) => (
            <div key={index} className="step-card">
              <div className="step-number">{index + 1}</div>
              <div className="step-icon">{step.icon}</div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-description">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="data-features">
          <h3>Características de los Datos</h3>
          <div className="features-grid">
            {dataFeatures.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-header">
                  <div className="feature-status active"></div>
                  <Database size={20} />
                </div>
                <h4>{feature.name}</h4>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="data-flow">
          <h3>Recolección de Datos Científicos</h3>
          <div className="flow-diagram">
            <div className="flow-step">
              <div className="flow-icon">
                <Eye size={24} />
              </div>
              <div className="flow-content">
                <h4>Observaciones</h4>
                <p>Datos de telescopios profesionales</p>
              </div>
            </div>
            
            <div className="flow-arrow">→</div>
            
            <div className="flow-step">
              <div className="flow-icon">
                <Download size={24} />
              </div>
              <div className="flow-content">
                <h4>Archivos Científicos</h4>
                <p>Publicaciones y catálogos</p>
              </div>
            </div>
            
            <div className="flow-arrow">→</div>
            
            <div className="flow-step">
              <div className="flow-icon">
                <Cpu size={24} />
              </div>
              <div className="flow-content">
                <h4>Procesamiento</h4>
                <p>Verificación y estandarización</p>
              </div>
            </div>
            
            <div className="flow-arrow">→</div>
            
            <div className="flow-step">
              <div className="flow-icon">
                <Database size={24} />
              </div>
              <div className="flow-content">
                <h4>Base de Datos</h4>
                <p>Almacenamiento local</p>
              </div>
            </div>
            
            <div className="flow-arrow">→</div>
            
            <div className="flow-step">
              <div className="flow-icon">
                <Cloud size={24} />
              </div>
              <div className="flow-content">
                <h4>Acceso Instantáneo</h4>
                <p>Consulta sin internet</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;