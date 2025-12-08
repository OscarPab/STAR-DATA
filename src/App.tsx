import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import Home from './pages/Home';
import About from './pages/About';
import StarDatabase from './pages/StarDatabase';
import { StarData } from './types';
import { searchStarInDatabase, getAllStars } from './utils/starDatabase';
import './App.css';

function App() {
  const [starData, setStarData] = useState<StarData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Buscar estrella en la base de datos local
  const handleSearchStar = async (starName: string) => {
    if (!starName.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Buscar en la base de datos local
      const starInfo = searchStarInDatabase(starName);
      
      if (!starInfo) {
        throw new Error(`La estrella "${starName}" no se encuentra en nuestra base de datos. Intenta con nombres como "Sirius", "Vega", "Betelgeuse", "Rigel", "Arcturus" o "Altair".`);
      }
      
      // Convertir a formato StarData
      const starData: StarData = {
        id: starInfo.id,
        name: starInfo.name,
        type: starInfo.type,
        temperature: starInfo.temperature,
        magnitude: starInfo.magnitude,
        distance: starInfo.distance,
        elements: starInfo.elements,
        spectralData: starInfo.composition,
        description: starInfo.description,
        apisUsed: ['Base de Datos StarSpectra'],
        coordinates: `${starInfo.coordinates.rightAscension}, ${starInfo.coordinates.declination}`,
        source: starInfo.source,
        constellation: starInfo.constellation,
        mass: starInfo.mass,
        radius: starInfo.radius,
        luminosity: starInfo.luminosity,
        age: starInfo.age,
        spectralClass: starInfo.spectralClass,
        evolutionStage: starInfo.evolutionStage,
        bayerName: starInfo.bayerName,
        commonName: starInfo.commonName
      };
      
      setStarData(starData);
      
    } catch (err: any) {
      console.error('Error de búsqueda:', err);
      setError(err.message || 'Error al buscar la estrella');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Router>
      <div className="App">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={
              <Home 
                starData={starData}
                onSearch={handleSearchStar}
                loading={loading}
                error={error}
              />
            } />
            <Route path="/about" element={<About />} />
            <Route path="/database" element={
              <StarDatabase 
                starData={starData}
                onSearch={handleSearchStar}
                loading={loading}
              />
            } />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;