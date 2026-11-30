import React, { Component, ErrorInfo, ReactNode, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import Home from './pages/Home';
import AnalyzerPage from './pages/AnalyzerPage';
import GuidePage from './pages/GuidePage';
import About from './pages/About';
import StarDatabase from './pages/StarDatabase';
import { StarRecord } from './types';
import { searchStarInDatabase, STAR_DATABASE } from './utils/starDatabase';
import { searchLiveAstroAPIs } from './services/astroAPIs';
import './App.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('StarSpectra runtime error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            padding: '2rem',
            textAlign: 'center',
            color: '#f1f5f9',
          }}
        >
          <h2>StarSpectra se actualizó o perdió la sesión de la pestaña</h2>
          <p style={{ color: '#94a3b8', maxWidth: '460px' }}>
            Recarga la página para restaurar la última versión de la aplicación.
          </p>
          <button
            type="button"
            onClick={() => {
              window.location.href = '/';
            }}
            style={{
              padding: '0.75rem 1.4rem',
              borderRadius: '12px',
              border: 'none',
              background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
              color: '#ffffff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Volver al inicio
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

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

      // If forceLive was requested for a solar/catalog star not indexed in extrasolar TAP (e.g. "Sol"),
      // fall back gracefully to the verified local catalog instead of showing a dead-end error.
      if (forceLive) {
        const fallbackLocal = searchStarInDatabase(query);
        if (fallbackLocal) {
          setStarData(fallbackLocal);
          return true;
        }
      }

      throw new Error(
        `No se encontró "${query}" ni en el catálogo local ni en las APIs en vivo de NASA Exoplanet Archive / SIMBAD. Prueba con "Sol", "Sirius", "Vega", "TRAPPIST-1", "HD 209458" o "Kepler-22".`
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
    <AppErrorBoundary>
      <Router>
        <ScrollManager />
        <div className="App">
          <Header />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route
                path="/analyzer"
                element={
                  <AnalyzerPage
                    starData={starData}
                    onSearch={handleSearchStar}
                    loading={loading}
                    error={error}
                  />
                }
              />
              <Route path="/guide" element={<GuidePage />} />
              <Route path="/about" element={<About />} />
              <Route
                path="/database"
                element={
                  <StarDatabase
                    onSelectAndAnalyze={handleSelectStarRecord}
                  />
                }
              />
              {/* Catch-all fallback so any unknown subpage redirects cleanly to Home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AppErrorBoundary>
  );
}

export default App;
