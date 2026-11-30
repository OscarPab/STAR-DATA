import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import Home from './pages/Home';
import About from './pages/About';
import StarDatabase from './pages/StarDatabase';
import { StarRecord } from './types';
import { searchStarInDatabase, STAR_DATABASE } from './utils/starDatabase';
import { searchLiveAstroAPIs } from './services/astroAPIs';
import './App.css';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, hash]);

  return null;
}

function App() {
  // Default to the Sun (IAU 2015 reference star) so the spectral analyzer is immediately interactive
  const [starData, setStarData] = useState<StarRecord | null>(STAR_DATABASE[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Searches the local curated catalog first, and automatically falls back to live
   * NASA Exoplanet Archive TAP + SIMBAD TAP (CDS) queries when not found locally
   * or when `forceLive` is requested.
   */
  const handleSearchStar = async (starName: string, forceLive = false): Promise<boolean> => {
    const query = starName.trim();
    if (!query) return false;

    setLoading(true);
    setError(null);

    try {
      if (!forceLive) {
        const localMatch = searchStarInDatabase(query);
        if (localMatch) {
          setStarData(localMatch);
          return true;
        }
      }

      const liveMatch = await searchLiveAstroAPIs(query);
      if (liveMatch) {
        setStarData(liveMatch);
        return true;
      }

      throw new Error(
        `No se encontró "${query}" ni en el catálogo local ni en las APIs en vivo de NASA Exoplanet Archive / SIMBAD. Prueba con "Sol", "Sirius A", "TRAPPIST-1", "HD 209458" o "Kepler-22".`
      );
    } catch (err: any) {
      setError(err.message || 'Error al consultar la estrella.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleSelectStarRecord = (star: StarRecord) => {
    setError(null);
    setStarData(star);
  };

  return (
    <Router>
      <ScrollManager />
      <div className="App">
        <Header />
        <main className="main-content">
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  starData={starData}
                  onSearch={handleSearchStar}
                  loading={loading}
                  error={error}
                />
              }
            />
            <Route path="/about" element={<About />} />
            <Route
              path="/database"
              element={
                <StarDatabase
                  onSelectAndAnalyze={handleSelectStarRecord}
                />
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
