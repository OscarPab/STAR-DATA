import React, { useState } from 'react';
import { BookOpen, Sparkles, Compass, Waves, Upload } from 'lucide-react';
import './DidacticGuide.css';

type TabKey = 'spectrum' | 'classes' | 'glossary' | 'upload';

const SPECTRAL_GUIDE = [
  { cls: 'O', color: '#60a5fa', temp: '> 30,000 K', desc: 'Azules súper calientes y masivas. Viven pocos millones de años. Ej: Alnitak, Meissa.' },
  { cls: 'B', color: '#93c5fd', temp: '10,000–30,000 K', desc: 'Blanco-azuladas muy luminosas con líneas de Helio (He I). Ej: Rigel, Spica.' },
  { cls: 'A', color: '#f8fafc', temp: '7,300–10,000 K', desc: 'Blancas con líneas de Hidrógeno (Balmer) muy marcadas. Ej: Sirius A, Vega.' },
  { cls: 'F', color: '#fef08a', temp: '6,000–7,300 K', desc: 'Blanco-amarillas ligeramente más calientes que el Sol. Ej: Procyon, Polaris.' },
  { cls: 'G', color: '#facc15', temp: '5,300–6,000 K', desc: 'Amarillas como nuestro Sol. Equilibrio entre hidrógeno y metales. Ej: Sol, α Centauri A.' },
  { cls: 'K', color: '#fb923c', temp: '3,900–5,300 K', desc: 'Naranjas, más frías y longevas que el Sol. Ej: Arcturus, Aldebaran, ε Eridani.' },
  { cls: 'M', color: '#f87171', temp: '< 3,900 K', desc: 'Rojas, las más abundantes del universo. Muestran moléculas de TiO. Ej: Betelgeuse, TRAPPIST-1.' },
  { cls: 'D', color: '#c084fc', temp: '8,000–40,000 K', desc: 'Enanas blancas: núcleos densos del tamaño de la Tierra. Ej: Sirius B, 40 Eridani B.' },
];

const GLOSSARY_ITEMS = [
  {
    term: 'Temperatura Efectiva (T_eff)',
    simple: 'Es la temperatura superficial promedio de la estrella en Kelvin (K).',
    why: 'Define su color: las estrellas rojas (~3,500 K) son más frías que las azules (>20,000 K). El Sol está a 5,772 K.',
  },
  {
    term: 'Curva de Cuerpo Negro (Planck) y Pico de Wien',
    simple: 'La línea amarilla punteada del gráfico muestra cómo brillaría una estrella ideal según su temperatura.',
    why: 'El pico de Wien (λ_max) indica el color donde emite más energía; cuanto más caliente es la estrella, más se mueve el pico hacia el azul/ultravioleta.',
  },
  {
    term: 'Líneas de Absorción y Ancho Equivalente (EW)',
    simple: 'Son los "valles" hacia abajo en el espectro. Cada elemento químico (H, Ca, Fe, Na, TiO) absorbe luz en colores exactos.',
    why: 'Funcionan como una huella digital cósmica: el ancho equivalente (EW) mide cuánta energía absorbe esa línea y ayuda a estimar abundancias.',
  },
  {
    term: 'Velocidad Radial (v_r) y Efecto Doppler',
    simple: 'Indica si la estrella se acerca a nosotros (valor negativo, corrimiento al azul) o se aleja (valor positivo, corrimiento al rojo).',
    why: 'Si mueves el deslizador v_r en el analizador, verás cómo las líneas se desplazan y el motor mide automáticamente la velocidad.',
  },
  {
    term: 'Magnitud Aparente (m_V) vs. Absoluta (M_V)',
    simple: 'm_V es qué tan brillante la vemos desde la Tierra; M_V es su brillo real si estuviera a 10 pársecs (32.6 años luz).',
    why: 'En astronomía, números más bajos o negativos significan MÁS brillo (Sirius tiene m_V = -1.46; el Sol, -26.74).',
  },
  {
    term: 'Metalicidad [Fe/H] y Gravedad Superficial (log g)',
    simple: '[Fe/H] compara cuántos elementos pesados tiene frente al Sol (0.00 dex = igual al Sol). log g mide la gravedad en su superficie.',
    why: 'Las gigantes infladas tienen log g bajo (~1–2), el Sol tiene 4.44 y las enanas blancas ultradensas rondan ~8.0.',
  },
];

const DidacticGuide: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('spectrum');

  return (
    <section className="didactic-guide" id="guia-didactica">
      <div className="container">
        <div className="guide-header">
          <div className="guide-badge">
            <BookOpen size={16} />
            <span>Guía Interactiva para Todo Público</span>
          </div>
          <h2 className="section-title">¿Qué es cada cosa y para qué sirve?</h2>
          <p className="guide-subtitle">
            No necesitas ser astrofísico para usar StarSpectra. Aprende en 2 minutos cómo desciframos la luz de las estrellas.
          </p>
        </div>

        <div className="guide-tabs" role="tablist" aria-label="Secciones de la guía didáctica">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'spectrum'}
            className={`guide-tab ${activeTab === 'spectrum' ? 'active' : ''}`}
            onClick={() => setActiveTab('spectrum')}
          >
            <Waves size={16} />
            1. Leer un Espectro
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'classes'}
            className={`guide-tab ${activeTab === 'classes' ? 'active' : ''}`}
            onClick={() => setActiveTab('classes')}
          >
            <Sparkles size={16} />
            2. Colores OBAFGKM
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'glossary'}
            className={`guide-tab ${activeTab === 'glossary' ? 'active' : ''}`}
            onClick={() => setActiveTab('glossary')}
          >
            <Compass size={16} />
            3. Glosario de Parámetros
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'upload'}
            className={`guide-tab ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveTab('upload')}
          >
            <Upload size={16} />
            4. Subir tus Datos
          </button>
        </div>

        <div className="guide-panel">
          {activeTab === 'spectrum' && (
            <div className="guide-steps-grid">
              <div className="guide-step-card">
                <span className="step-pill">Paso 1</span>
                <h3>La curva azul es la luz de la estrella</h3>
                <p>
                  El eje horizontal muestra los colores de la luz en nanómetros (del violeta <strong>380 nm</strong> al rojo <strong>720 nm</strong>).
                  El eje vertical indica cuánta luz emite en cada color.
                </p>
              </div>
              <div className="guide-step-card">
                <span className="step-pill">Paso 2</span>
                <h3>La línea amarilla revela su temperatura</h3>
                <p>
                  StarSpectra ajusta una curva física de <strong>cuerpo negro (Planck)</strong>. Si sube hacia la izquierda (azul), la estrella es muy caliente; si sube hacia la derecha (rojo), es más fría.
                </p>
              </div>
              <div className="guide-step-card">
                <span className="step-pill">Paso 3</span>
                <h3>Las caídas son huellas químicas</h3>
                <p>
                  Cada pozo estrecho (como <strong>Hα</strong>, <strong>Ca II K</strong> o <strong>Na I D</strong>) ocurre porque átomos en la atmósfera de la estrella absorben exactamente ese color. ¡Así sabemos de qué está hecha sin viajar hasta allá!
                </p>
              </div>
              <div className="guide-step-card">
                <span className="step-pill">Paso 4</span>
                <h3>Experimenta con el deslizador Doppler</h3>
                <p>
                  Prueba mover el control <strong>v_r (km/s)</strong> en el analizador o activar <strong>Normalizar al continuo</strong> para aislar las líneas de absorción como hacen los astrónomos profesionales.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'classes' && (
            <div className="spectral-classes-grid">
              {SPECTRAL_GUIDE.map((item) => (
                <div key={item.cls} className="spectral-class-card">
                  <div className="class-dot-row">
                    <span
                      className="class-orb"
                      style={{ background: item.color, boxShadow: `0 0 16px ${item.color}` }}
                    />
                    <strong>Tipo {item.cls}</strong>
                    <span className="class-temp">{item.temp}</span>
                  </div>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'glossary' && (
            <div className="glossary-grid">
              {GLOSSARY_ITEMS.map((item) => (
                <article key={item.term} className="glossary-card">
                  <h3>{item.term}</h3>
                  <p className="glossary-simple">{item.simple}</p>
                  <p className="glossary-why">
                    <strong>¿Para qué sirve?</strong> {item.why}
                  </p>
                </article>
              ))}
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="upload-guide-grid">
              <div className="guide-step-card">
                <span className="step-pill">Formatos admitidos</span>
                <h3>CSV, TSV, TXT y FITS 1D</h3>
                <p>
                  Puedes subir espectros reales de telescopios o laboratorios escolares en texto plano (dos columnas: <code>longitud_de_onda, flujo</code>) o archivos astronómicos estándar <strong>.fits</strong> 1D (IEEE float32/64).
                </p>
              </div>
              <div className="guide-step-card">
                <span className="step-pill">Unidades automáticas</span>
                <h3>Ångströms o nanómetros</h3>
                <p>
                  Si tu archivo viene en Ångströms (ej. <code>4000–7000 Å</code>), StarSpectra lo detecta y convierte automáticamente a nanómetros (<code>400–700 nm</code>) antes de ajustar Planck y medir líneas.
                </p>
              </div>
              <div className="guide-step-card">
                <span className="step-pill">Exportación</span>
                <h3>Descarga resultados reproducibles</h3>
                <p>
                  Con los botones <strong>CSV Espectro</strong> y <strong>Reporte JSON</strong> puedes guardar el espectro, el ajuste de temperatura, las líneas medidas y sus incertidumbres para reportes o artículos científicos.
                </p>
                <a
                  href="#subir-espectro"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    marginTop: '0.75rem',
                    padding: '0.45rem 0.9rem',
                    borderRadius: '999px',
                    background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
                    color: '#ffffff',
                    textDecoration: 'none',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                  }}
                >
                  <Upload size={14} />
                  Ir a subir mi archivo ahora ↑
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default DidacticGuide;
