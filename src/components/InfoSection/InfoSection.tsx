import React from 'react';
import { Atom, Thermometer, Brain, Satellite, Zap, Eye } from 'lucide-react';
import './InfoSection.css';

const InfoSection: React.FC = () => {
  const infoCards = [
    {
      icon: <Atom size={32} />,
      title: "Espectroscopía",
      description: "Cada elemento químico absorbe y emite luz en longitudes de onda específicas, creando una huella digital única en el espectro que permite su identificación.",
      color: "#00D4FF"
    },
    {
      icon: <Thermometer size={32} />,
      title: "Temperatura Estelar",
      description: "Del color y espectro determinamos la temperatura superficial: desde 3,000K (gigantes rojas) hasta 50,000K (estrellas azules). El Sol está a 5,778K.",
      color: "#FF2E9D"
    },
    {
      icon: <Brain size={32} />,
      title: "Composición Química",
      description: "Analizando las líneas espectrales, identificamos elementos como hidrógeno, helio, hierro, carbono y otros elementos pesados formados en supernovas.",
      color: "#9D4EDD"
    },
    {
      icon: <Satellite size={32} />,
      title: "Tecnología Espacial",
      description: "Telescopios como Hubble, James Webb y GAIA proveen datos espectroscópicos de alta resolución para análisis científico avanzado.",
      color: "#FFD700"
    }
  ];

  // Datos del espacio locales (sin importar de API)
  const SPACE_FACTS = [
    "Una cucharadita de materia de estrella de neutrones pesaría 6 mil millones de toneladas",
    "El Sol contiene el 99.86% de la masa de todo el Sistema Solar",
    "Hay más estrellas en el universo que granos de arena en todas las playas de la Tierra",
    "Las estrellas de neutrones pueden girar hasta 600 veces por segundo",
    "Betelgeuse es tan grande que si estuviera en nuestro Sistema Solar, se extendería más allá de la órbita de Júpiter",
    "La luz de las estrellas que vemos hoy puede tener miles de años de antigüedad",
    "El núcleo del Sol alcanza temperaturas de 15 millones de grados Celsius",
    "Las estrellas no titilan realmente, es la atmósfera terrestre la que causa ese efecto",
    "El color de una estrella revela su temperatura: rojas son más frías, azules son más calientes",
    "Nuestro Sol es una estrella enana amarilla de tamaño promedio"
  ];

  return (
    <section className="info-section" id="como-funciona">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">La Ciencia Detrás de las Estrellas</h2>
          <p className="section-subtitle">
            Comprende cómo los astrónomos usan la luz para descifrar la composición del universo
          </p>
        </div>
        
        <div className="info-grid">
          {infoCards.map((card, index) => (
            <div 
              key={index} 
              className="info-card"
              style={{ '--card-color': card.color } as React.CSSProperties}
            >
              <div className="card-icon" style={{ color: card.color }}>
                {card.icon}
              </div>
              <h3 className="card-title">{card.title}</h3>
              <p className="card-description">{card.description}</p>
              <div className="card-glow"></div>
            </div>
          ))}
        </div>
        
        <div className="facts-section">
          <h3>Datos Fascinantes del Espacio</h3>
          <div className="facts-grid">
            {SPACE_FACTS.map((fact, index) => (
              <div key={index} className="fact-card">
                <div className="fact-icon">
                  {index % 3 === 0 ? <Zap size={20} /> : 
                   index % 3 === 1 ? <Eye size={20} /> : 
                   <Brain size={20} />}
                </div>
                <p>{fact}</p>
              </div>
            ))}
          </div>
        </div>
        
        <div className="spectral-process">
          <h3>Proceso de Análisis Espectral</h3>
          <div className="process-steps">
            <div className="process-step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h4>Captura de Luz</h4>
                <p>Telescopios capturan la luz estelar a través de espectrógrafos</p>
              </div>
            </div>
            <div className="process-arrow">→</div>
            <div className="process-step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h4>Separación de Colores</h4>
                <p>La luz se descompone en un espectro continuo</p>
              </div>
            </div>
            <div className="process-arrow">→</div>
            <div className="process-step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h4>Detección de Líneas</h4>
                <p>Se identifican líneas de absorción/emisión</p>
              </div>
            </div>
            <div className="process-arrow">→</div>
            <div className="process-step">
              <div className="step-number">4</div>
              <div className="step-content">
                <h4>Identificación</h4>
                <p>Cada línea se asocia a elementos químicos específicos</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InfoSection;