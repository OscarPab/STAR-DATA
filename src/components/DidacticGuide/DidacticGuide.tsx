import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Thermometer,
  Waves,
  Activity,
  Upload,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Atom,
  Smartphone,
} from 'lucide-react';
import {
  classifySpectralClassFromTeff,
  planckRadianceNm,
  wienPeakWavelengthNm,
} from '../../physics';
import './DidacticGuide.css';

const SLIDE_META = [
  { id: 'intro', short: '1. La Luz', title: '¿Qué es un Espectro Estelar?' },
  { id: 'planck', short: '2. Planck & Wien', title: 'Temperatura, Color y Cuerpo Negro' },
  { id: 'classes', short: '3. OBAFGKM', title: 'Clasificación Espectral y Física de Saha' },
  { id: 'lines', short: '4. Huellas', title: 'Líneas de Absorción y Ancho Equivalente' },
  { id: 'doppler', short: '5. Doppler', title: 'Velocidad Radial y Efecto Doppler' },
  { id: 'quiz', short: '6. Práctica', title: 'Datos Reales (CSV/FITS) y Reto Rápido' },
];

const SPECTRUM_BANDS = [
  {
    name: 'Violeta',
    range: '380–435 nm',
    energy: '2.85–3.26 eV',
    color: '#8b5cf6',
    lines: 'Ca II H y K (393.4 / 396.8 nm), Hδ (410.2 nm), Hγ (434.0 nm)',
    note: 'Sensible a estrellas calientes y actividad cromosférica en estrellas tipo Sol.',
  },
  {
    name: 'Azul / Cian',
    range: '435–500 nm',
    energy: '2.48–2.85 eV',
    color: '#38bdf8',
    lines: 'Hβ (486.1 nm), He I (447.1 nm), Fe I y CH (banda G en 430 nm)',
    note: 'Clave para medir el balance de hidrógeno vs. metales en estrellas F y G.',
  },
  {
    name: 'Verde',
    range: '500–565 nm',
    energy: '2.19–2.48 eV',
    color: '#22c55e',
    lines: 'Triplete de Mg I b (516.7 / 517.3 / 518.4 nm), Fe I (527.0 nm)',
    note: 'El pico de emisión del Sol (502 nm) cae justo aquí; Mg I b mide gravedad superficial (log g).',
  },
  {
    name: 'Amarillo / Naranja',
    range: '565–625 nm',
    energy: '1.98–2.19 eV',
    color: '#facc15',
    lines: 'Doblete de Sodio Na I D1/D2 (589.0 / 589.6 nm), He I D3 (587.6 nm)',
    note: 'Muy intenso en estrellas K y M; también rastrea gas interestelar frío.',
  },
  {
    name: 'Rojo',
    range: '625–720 nm',
    energy: '1.72–1.98 eV',
    color: '#ef4444',
    lines: 'Hidrógeno Hα (656.28 nm), bandas moleculares de TiO (705 nm)',
    note: 'Hα es la línea más famosa de la astronomía; las bandas de TiO dominan en enanas y gigantes rojas M.',
  },
];

const SPECTRAL_GUIDE = [
  {
    cls: 'O',
    color: '#60a5fa',
    temp: '> 30,000 K',
    logg: '3.5–4.2',
    lines: 'He II, He I, O III, H débil (muy ionizado)',
    desc: 'Azules ultracalientes y masivas (>16 M☉). Emiten sobre todo en el ultravioleta y viven solo unos pocos millones de años.',
    examples: 'Alnitak, Naos, Meissa',
  },
  {
    cls: 'B',
    color: '#93c5fd',
    temp: '10,000–30,000 K',
    logg: '3.0–4.2',
    lines: 'He I neutro intenso, Balmer moderado',
    desc: 'Blanco-azuladas muy luminosas. El helio neutro alcanza su máximo alrededor de B2 (~20,000 K).',
    examples: 'Rigel, Spica, Bellatrix',
  },
  {
    cls: 'A',
    color: '#f8fafc',
    temp: '7,300–10,000 K',
    logg: '3.8–4.4',
    lines: 'Líneas de Balmer (Hα, Hβ, Hγ, Hδ) en su MÁXIMO',
    desc: 'Blancas brillantes. A ~9,500 K la temperatura es perfecta para poblar el nivel n=2 del hidrógeno sin ionizarlo por completo.',
    examples: 'Sirius A, Vega, Altair',
  },
  {
    cls: 'F',
    color: '#fef08a',
    temp: '6,000–7,300 K',
    logg: '3.9–4.4',
    lines: 'Ca II H & K crecientes, Fe I, Balmer más débil',
    desc: 'Blanco-amarillas ligeramente más calientes que el Sol. Zona de transición donde aparecen decenas de líneas metálicas.',
    examples: 'Procyon A, Canopus, Polaris',
  },
  {
    cls: 'G',
    color: '#facc15',
    temp: '5,300–6,000 K',
    logg: '4.2–4.5',
    lines: 'Ca II H & K muy fuertes, Fe I, Mg I b, Na I D, banda G (CH)',
    desc: 'Estrellas amarillas como nuestro Sol (G2V, 5,772 K). Estables durante ~10,000 millones de años.',
    examples: 'Sol, α Centauri A, 18 Scorpii',
  },
  {
    cls: 'K',
    color: '#fb923c',
    temp: '3,900–5,300 K',
    logg: '1.5–4.7',
    lines: 'Metales neutros (Fe I, Ca I, Na I D) muy marcados',
    desc: 'Naranjas, más frías y longevas que el Sol. Incluye tanto enanas estables como gigantes rojas-naranjas evolucionadas.',
    examples: 'Arcturus, Aldebaran, ε Eridani',
  },
  {
    cls: 'M',
    color: '#f87171',
    temp: '< 3,900 K',
    logg: '0.0–5.2',
    lines: 'Bandas moleculares de Óxido de Titanio (TiO) y Na I',
    desc: 'Rojas, representan ~75% de las estrellas de la galaxia. Su baja temperatura permite que sobrevivan moléculas en su atmósfera.',
    examples: 'Betelgeuse, Proxima Centauri, TRAPPIST-1',
  },
  {
    cls: 'D',
    color: '#c084fc',
    temp: '8,000–40,000 K',
    logg: '7.5–8.5',
    lines: 'Balmer extremadamente anchas (ensanchamiento Stark)',
    desc: 'Enanas blancas: remanentes ultradensos del tamaño de la Tierra. Su altísima gravedad ensancha dramáticamente las líneas espectrales.',
    examples: 'Sirius B, Procyon B, 40 Eridani B',
  },
];

const KEY_LINES = [
  {
    name: 'Hα (Balmer)',
    wave: '656.28 nm',
    species: 'Hidrógeno neutro (n=2 → 3)',
    role: 'Mide temperatura, actividad cromosférica y es la referencia principal para velocidad radial Doppler.',
    bestIn: 'Clases A, F y G',
  },
  {
    name: 'Ca II K y H',
    wave: '393.37 / 396.85 nm',
    species: 'Calcio ionizado una vez',
    role: 'Las líneas más profundas del espectro solar. Diagnóstico clave de temperatura en estrellas F–K y cromosferas activas.',
    bestIn: 'Clases F, G y K',
  },
  {
    name: 'Na I Doblete D',
    wave: '589.00 / 589.59 nm',
    species: 'Sodio neutro',
    role: 'Muy sensible a temperaturas frías y gravedad superficial; también detecta atmósferas de exoplanetas en tránsito.',
    bestIn: 'Clases G, K y M',
  },
  {
    name: 'Mg I Triplete b',
    wave: '516.7 / 517.3 / 518.4 nm',
    species: 'Magnesio neutro',
    role: 'Sus alas anchas dependen de la presión atmosférica, lo que permite distinguir enanas (log g ~ 4.5) de gigantes (log g ~ 1.5).',
    bestIn: 'Clases G y K',
  },
  {
    name: 'Bandas de TiO',
    wave: '705.4 nm (y 495–760 nm)',
    species: 'Molécula de Óxido de Titanio',
    role: 'Esculpen "dientes de sierra" profundos en el espectro; definen la clasificación de estrellas M frías (<3,900 K).',
    bestIn: 'Clase M (enanas y supergigantes rojas)',
  },
];

const QUIZ_QUESTIONS = [
  {
    q: 'Si una estrella tiene su pico de Wien en el azul/ultravioleta (λ_max ≈ 290 nm), ¿cómo es comparada con el Sol?',
    options: [
      'Mucho más fría que el Sol (~3,000 K)',
      'Mucho más caliente que el Sol (~10,000 K)',
      'Exactamente de la misma temperatura',
    ],
    correct: 1,
    explain: 'Por la Ley de Wien (λ_max = 2.898×10⁶ / T), menor longitud de onda implica mayor temperatura: ~290 nm corresponde a ~10,000 K (tipo A0 como Vega).',
  },
  {
    q: 'La línea Hα (reposo: 656.28 nm) se observa en una estrella en 656.60 nm. ¿Qué significa?',
    options: [
      'La estrella se aleja de nosotros (corrimiento al rojo, v_r > 0)',
      'La estrella se acerca a nosotros (corrimiento al azul, v_r < 0)',
      'La estrella no tiene hidrógeno',
    ],
    correct: 0,
    explain: 'Al aumentar la longitud de onda (+0.32 nm), hay corrimiento al rojo (redshift): v_r ≈ c · (Δλ/λ₀) ≈ +146 km/s.',
  },
  {
    q: '¿Por qué las líneas de absorción del hidrógeno (Balmer) son más intensas en estrellas tipo A (~9,500 K) que en estrellas tipo O (~35,000 K)?',
    options: [
      'Porque las estrellas O casi no tienen hidrógeno',
      'Porque a >30,000 K el hidrógeno está casi totalmente ionizado y no tiene electrones en n=2',
      'Porque la luz azul no puede absorberse',
    ],
    correct: 1,
    explain: '¡Exacto! Todas las estrellas normales son ~70% hidrógeno, pero la ecuación de Saha muestra que en estrellas O el calor arranca el electrón (H II) impidiendo transiciones de Balmer.',
  },
];

function tempToColor(teff: number): string {
  if (teff >= 25000) return '#60a5fa';
  if (teff >= 10000) return '#93c5fd';
  if (teff >= 7300) return '#f8fafc';
  if (teff >= 6000) return '#fef08a';
  if (teff >= 5200) return '#facc15';
  if (teff >= 3900) return '#fb923c';
  return '#f87171';
}

const DidacticGuide: React.FC = () => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [selectedBand, setSelectedBand] = useState(0);
  const [simTeff, setSimTeff] = useState(5772);
  const [selectedClassIdx, setSelectedClassIdx] = useState(4); // G (Sun)
  const [selectedLineIdx, setSelectedLineIdx] = useState(0);
  const [simVr, setSimVr] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const totalSlides = SLIDE_META.length;
  const progressPct = ((slideIndex + 1) / totalSlides) * 100;

  const goNext = () => setSlideIndex((i) => Math.min(totalSlides - 1, i + 1));
  const goPrev = () => setSlideIndex((i) => Math.max(0, i - 1));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    if ((e.target as HTMLElement).closest('input[type="range"]')) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    // Trigger horizontal swipe only if predominantly horizontal
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  // Interactive Planck SVG path for Slide 2
  const planckCurve = useMemo(() => {
    const w = 360;
    const h = 150;
    const wavelengths: number[] = [];
    const vals: number[] = [];
    let maxVal = 0;
    for (let nm = 250; nm <= 1100; nm += 15) {
      const v = planckRadianceNm(nm, simTeff);
      wavelengths.push(nm);
      vals.push(v);
      if (v > maxVal) maxVal = v;
    }
    const pts = wavelengths
      .map((nm, i) => {
        const x = ((nm - 250) / (1100 - 250)) * w;
        const y = h - 14 - (vals[i] / (maxVal || 1)) * (h - 26);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
    const peakNm = wienPeakWavelengthNm(simTeff);
    const peakX = Math.max(4, Math.min(w - 4, ((peakNm - 250) / (1100 - 250)) * w));
    // Visible window 380..720 nm
    const visX1 = ((380 - 250) / (1100 - 250)) * w;
    const visX2 = ((720 - 250) / (1100 - 250)) * w;
    return { pts, peakNm, peakX, visX1, visX2, w, h };
  }, [simTeff]);

  // Interactive Doppler H-alpha calculation for Slide 5
  const hAlphaRest = 656.28;
  const cKmS = 299792.458;
  const hAlphaObs = hAlphaRest * (1 + simVr / cKmS);
  const deltaLambda = hAlphaObs - hAlphaRest;
  // Map -300..+300 km/s to percentage along mini ruler (15%..85%)
  const dopplerPosPct = 50 + (simVr / 300) * 35;

  const activeBand = SPECTRUM_BANDS[selectedBand];
  const activeClass = SPECTRAL_GUIDE[selectedClassIdx];
  const activeLine = KEY_LINES[selectedLineIdx];

  return (
    <section className="didactic-guide presentation-mode" id="guia-didactica">
      <div className="container">
        {/* Presentation Header */}
        <div className="guide-header">
          <div className="guide-badge">
            <BookOpen size={15} />
            <span>Curso Interactivo • Modo Presentación</span>
          </div>
          <h1 className="section-title">Guía de Espectroscopía Estelar</h1>
          <p className="guide-subtitle">
            Desliza o usa las flechas para recorrer 6 lecciones interactivas con simuladores en vivo de Planck, OBAFGKM y Doppler.
          </p>
        </div>

        {/* Chapter Pills & Progress Bar */}
        <div className="deck-nav-wrapper">
          <div className="deck-progress-row">
            <span className="deck-counter">
              Diapositiva <strong>{slideIndex + 1}</strong> de {totalSlides}
            </span>
            <span className="deck-swipe-hint">
              <Smartphone size={14} />
              Desliza horizontalmente en celular
            </span>
          </div>
          <div className="deck-progress-track" aria-hidden="true">
            <div className="deck-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="deck-chapter-pills" role="tablist" aria-label="Diapositivas de la guía">
            {SLIDE_META.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={slideIndex === idx}
                className={`deck-pill ${slideIndex === idx ? 'active' : ''} ${idx < slideIndex ? 'visited' : ''}`}
                onClick={() => setSlideIndex(idx)}
              >
                {s.short}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Slide Stage */}
        <div
          className="slide-stage"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="slide-title-bar">
            <span className="slide-num-badge">0{slideIndex + 1}</span>
            <h2>{SLIDE_META[slideIndex].title}</h2>
          </div>

          {/* SLIDE 1: What is a Stellar Spectrum */}
          {slideIndex === 0 && (
            <div className="slide-body">
              <p className="slide-lead">
                Nunca hemos viajado a otra estrella, pero su luz viaja millones de años hasta nuestros telescopios trayendo su
                <strong> temperatura, composición química, gravedad y velocidad</strong> codificadas en un espectro.
              </p>

              <div className="slide-cards-3">
                <div className="concept-card">
                  <span className="concept-tag">1. Continuo Térmico</span>
                  <h3>La forma global</h3>
                  <p>
                    El interior denso y caliente de la estrella emite luz en todos los colores siguiendo la curva de cuerpo negro de Planck.
                  </p>
                </div>
                <div className="concept-card">
                  <span className="concept-tag">2. Atmósfera (Fotosfera)</span>
                  <h3>Líneas de absorción</h3>
                  <p>
                    Al atravesar las capas externas más frías, cada átomo (H, Ca, Fe, Na, Mg) absorbe fotones de energía exacta y deja un valle oscuro.
                  </p>
                </div>
                <div className="concept-card">
                  <span className="concept-tag">3. Diagnóstico</span>
                  <h3>Huella cósmica</h3>
                  <p>
                    Midiendo la forma del continuo y la posición/profundidad de cada línea, reconstruimos la física completa de la estrella.
                  </p>
                </div>
              </div>

              <div className="interactive-box">
                <div className="interactive-box-header">
                  <Waves size={17} />
                  <strong>Explora las bandas del espectro visible (toca un color):</strong>
                </div>

                <div className="rainbow-selector" role="group" aria-label="Bandas del espectro visible">
                  {SPECTRUM_BANDS.map((band, idx) => (
                    <button
                      key={band.name}
                      type="button"
                      className={`rainbow-btn ${selectedBand === idx ? 'active' : ''}`}
                      style={{
                        borderColor: selectedBand === idx ? band.color : 'rgba(148,163,184,0.2)',
                        boxShadow: selectedBand === idx ? `0 0 18px ${band.color}55` : 'none',
                      }}
                      onClick={() => setSelectedBand(idx)}
                    >
                      <span className="rainbow-swatch" style={{ background: band.color }} />
                      <span>{band.name}</span>
                    </button>
                  ))}
                </div>

                <div className="band-detail-panel">
                  <div className="band-detail-metrics">
                    <span><strong>Longitud de onda:</strong> {activeBand.range}</span>
                    <span><strong>Energía del fotón:</strong> {activeBand.energy}</span>
                  </div>
                  <p><strong>Líneas clave:</strong> {activeBand.lines}</p>
                  <p className="band-note">{activeBand.note}</p>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 2: Planck & Wien Interactive Simulator */}
          {slideIndex === 1 && (
            <div className="slide-body">
              <p className="slide-lead">
                Cuanto más caliente es una estrella, más energía emite y más se desplaza su pico de emisión hacia el azul y ultravioleta
                (<strong>Ley de Wien:</strong> <code>λ_max = 2.898 × 10⁶ / T</code> en nm).
              </p>

              <div className="interactive-box planck-lab">
                <div className="planck-controls-row">
                  <div className="planck-star-preview">
                    <span
                      className="sim-star-orb"
                      style={{
                        background: tempToColor(simTeff),
                        boxShadow: `0 0 32px ${tempToColor(simTeff)}`,
                      }}
                    />
                    <div>
                      <strong className="sim-temp-readout">{simTeff.toLocaleString()} K</strong>
                      <span className="sim-class-readout">
                        Clase {classifySpectralClassFromTeff(simTeff)} · Pico λ_max = {Math.round(planckCurve.peakNm)} nm
                      </span>
                    </div>
                  </div>

                  <div className="planck-presets">
                    {[
                      { label: 'Betelgeuse (3,600 K)', t: 3600 },
                      { label: 'Sol (5,772 K)', t: 5772 },
                      { label: 'Sirius A (9,940 K)', t: 9940 },
                      { label: 'Rigel (12,100 K)', t: 12100 },
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        className={`preset-chip ${simTeff === p.t ? 'active' : ''}`}
                        onClick={() => setSimTeff(p.t)}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="sim-slider-label">
                  <span>
                    <Thermometer size={15} /> Ajusta la temperatura efectiva (T_eff):
                  </span>
                  <input
                    type="range"
                    min={2800}
                    max={22000}
                    step={50}
                    value={simTeff}
                    onChange={(e) => setSimTeff(Number(e.target.value))}
                  />
                </label>

                <div className="planck-svg-wrap">
                  <svg
                    viewBox={`0 0 ${planckCurve.w} ${planckCurve.h}`}
                    className="planck-svg"
                    role="img"
                    aria-label="Simulación interactiva de curva de cuerpo negro de Planck"
                  >
                    <defs>
                      <linearGradient id="visibleWindowGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.22" />
                        <stop offset="28%" stopColor="#38bdf8" stopOpacity="0.22" />
                        <stop offset="52%" stopColor="#22c55e" stopOpacity="0.22" />
                        <stop offset="76%" stopColor="#facc15" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#ef4444" stopOpacity="0.22" />
                      </linearGradient>
                    </defs>
                    {/* Visible window band */}
                    <rect
                      x={planckCurve.visX1}
                      y={6}
                      width={planckCurve.visX2 - planckCurve.visX1}
                      height={planckCurve.h - 20}
                      fill="url(#visibleWindowGrad)"
                    />
                    <text x={planckCurve.visX1 + 4} y={18} fill="#cbd5e1" fontSize="9">
                      Ventana Visible (380–720 nm)
                    </text>
                    {/* Wien peak vertical guide */}
                    <line
                      x1={planckCurve.peakX}
                      y1={6}
                      x2={planckCurve.peakX}
                      y2={planckCurve.h - 14}
                      stroke="#facc15"
                      strokeDasharray="4 3"
                      strokeWidth="1.5"
                    />
                    {/* Planck curve */}
                    <polyline
                      fill="none"
                      stroke={tempToColor(simTeff)}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={planckCurve.pts}
                    />
                    {/* Axis labels */}
                    <text x="6" y={planckCurve.h - 2} fill="#94a3b8" fontSize="9">UV (250 nm)</text>
                    <text x={planckCurve.w / 2 - 20} y={planckCurve.h - 2} fill="#94a3b8" fontSize="9">675 nm</text>
                    <text x={planckCurve.w - 58} y={planckCurve.h - 2} fill="#94a3b8" fontSize="9">IR (1100 nm)</text>
                  </svg>
                </div>

                <p className="sim-insight">
                  <strong>Observa:</strong> {simTeff > 9000
                    ? 'El pico ya salió hacia el ultravioleta; en el rango visible la curva cae de izquierda a derecha, por eso la estrella se ve azul-blanca.'
                    : simTeff < 4200
                    ? 'El pico se desplazó al infrarrojo cercano; en el visible domina el extremo rojo, dando estrellas naranjas o rojas.'
                    : 'El pico cae justo en el centro del espectro visible (verde-amarillo), produciendo luz blanca-amarilla como la de nuestro Sol.'}
                </p>
              </div>
            </div>
          )}

          {/* SLIDE 3: OBAFGKM & Saha Physics */}
          {slideIndex === 2 && (
            <div className="slide-body">
              <p className="slide-lead">
                Las estrellas se clasifican de mayor a menor temperatura con la secuencia <strong>O – B – A – F – G – K – M</strong> (más las enanas blancas <strong>D</strong>).
                Toca cada clase para ver por qué cambian sus líneas espectrales según la física de <strong>Boltzmann y Saha</strong>:
              </p>

              <div className="class-selector-row" role="group" aria-label="Clases espectrales">
                {SPECTRAL_GUIDE.map((item, idx) => (
                  <button
                    key={item.cls}
                    type="button"
                    className={`class-select-btn ${selectedClassIdx === idx ? 'active' : ''}`}
                    onClick={() => setSelectedClassIdx(idx)}
                  >
                    <span
                      className="class-mini-orb"
                      style={{ background: item.color, boxShadow: `0 0 12px ${item.color}` }}
                    />
                    <strong>{item.cls}</strong>
                  </button>
                ))}
              </div>

              <div className="class-detail-card">
                <div className="class-detail-head">
                  <span
                    className="class-big-orb"
                    style={{ background: activeClass.color, boxShadow: `0 0 28px ${activeClass.color}` }}
                  />
                  <div>
                    <h3>Clase Espectral {activeClass.cls}</h3>
                    <div className="class-meta-chips">
                      <span>T_eff: {activeClass.temp}</span>
                      <span>log g típico: {activeClass.logg} dex</span>
                    </div>
                  </div>
                </div>
                <p className="class-detail-desc">{activeClass.desc}</p>
                <div className="class-detail-grid">
                  <div>
                    <small>Líneas espectrales dominantes</small>
                    <strong>{activeClass.lines}</strong>
                  </div>
                  <div>
                    <small>Ejemplos en StarSpectra</small>
                    <strong>{activeClass.examples}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 4: Absorption Lines & Equivalent Width */}
          {slideIndex === 3 && (
            <div className="slide-body">
              <p className="slide-lead">
                Para cuantificar una línea sin depender del brillo total de la estrella, los astrónomos dividen el espectro por su continuo
                y calculan el <strong>Ancho Equivalente (EW)</strong>: el ancho en nanómetros de un rectángulo totalmente negro con la misma área que la línea.
              </p>

              <div className="formula-banner">
                <code>EW = ∫ (1 − F_λ / F_continuo) dλ</code>
                <span>Mayor EW → absorción más fuerte (más abundancia o condiciones óptimas de T y presión)</span>
              </div>

              <div className="interactive-box">
                <div className="interactive-box-header">
                  <Atom size={17} />
                  <strong>Selecciona una línea de Fraunhofer clave:</strong>
                </div>

                <div className="line-pills">
                  {KEY_LINES.map((line, idx) => (
                    <button
                      key={line.name}
                      type="button"
                      className={`preset-chip ${selectedLineIdx === idx ? 'active' : ''}`}
                      onClick={() => setSelectedLineIdx(idx)}
                    >
                      {line.name}
                    </button>
                  ))}
                </div>

                <div className="line-detail-box">
                  <div className="line-detail-top">
                    <h3>{activeLine.name}</h3>
                    <span className="line-wave-badge">{activeLine.wave}</span>
                  </div>
                  <p><strong>Especie química:</strong> {activeLine.species}</p>
                  <p><strong>¿Qué diagnostica?</strong> {activeLine.role}</p>
                  <p><strong>Dónde destaca más:</strong> {activeLine.bestIn}</p>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 5: Doppler Effect Interactive Simulator */}
          {slideIndex === 4 && (
            <div className="slide-body">
              <p className="slide-lead">
                Si una estrella se mueve hacia nosotros o se aleja, todas sus líneas espectrales se desplazan en longitud de onda por el
                <strong> Efecto Doppler</strong>: <code>v_r ≈ c · (λ_obs − λ_0) / λ_0</code>. Así descubrimos exoplanetas y estrellas binarias.
              </p>

              <div className="interactive-box doppler-lab">
                <div className="doppler-readout-row">
                  <div>
                    <small>Velocidad Radial (v_r)</small>
                    <strong
                      style={{
                        color: simVr < -5 ? '#38bdf8' : simVr > 5 ? '#f87171' : '#e2e8f0',
                      }}
                    >
                      {simVr > 0 ? `+${simVr}` : simVr} km/s
                    </strong>
                  </div>
                  <div>
                    <small>Hα observada (λ_obs)</small>
                    <strong>{hAlphaObs.toFixed(3)} nm</strong>
                  </div>
                  <div>
                    <small>Desplazamiento (Δλ)</small>
                    <strong>{deltaLambda >= 0 ? `+${deltaLambda.toFixed(3)}` : deltaLambda.toFixed(3)} nm</strong>
                  </div>
                </div>

                <label className="sim-slider-label">
                  <span>
                    <Activity size={15} /> Mueve la velocidad radial de la estrella (-300 a +300 km/s):
                  </span>
                  <input
                    type="range"
                    min={-300}
                    max={300}
                    step={5}
                    value={simVr}
                    onChange={(e) => setSimVr(Number(e.target.value))}
                  />
                </label>

                <div className="doppler-ruler">
                  <div className="doppler-ruler-spectrum" />
                  <div className="doppler-marker rest" style={{ left: '50%' }}>
                    <span>Reposo (656.28 nm)</span>
                  </div>
                  <div className="doppler-marker obs" style={{ left: `${dopplerPosPct}%` }}>
                    <span>Observada</span>
                  </div>
                </div>

                <p className="sim-insight">
                  {simVr < -10
                    ? '🔵 Corrimiento al azul (Blueshift): la estrella se acerca a la Tierra y las ondas de luz se comprimen.'
                    : simVr > 10
                    ? '🔴 Corrimiento al rojo (Redshift): la estrella se aleja de la Tierra y las ondas de luz se estiran.'
                    : '⚪ En reposo relativo: la línea observada coincide exactamente con el valor de laboratorio (NIST).'}
                </p>
              </div>
            </div>
          )}

          {/* SLIDE 6: Real Data & Interactive Quiz */}
          {slideIndex === 5 && (
            <div className="slide-body">
              <div className="slide-cards-2">
                <div className="concept-card">
                  <span className="concept-tag"><Upload size={13} /> Archivos Reales</span>
                  <h3>Importa CSV, TSV o FITS 1D</h3>
                  <p>
                    En el Analizador puedes arrastrar espectros reales de telescopios (como HST/STIS o espectrógrafos escolares).
                    StarSpectra detecta automáticamente Ångströms o nanómetros, ajusta Planck y mide las líneas NIST.
                  </p>
                </div>
                <div className="concept-card">
                  <span className="concept-tag"><Sparkles size={13} /> NASA &amp; SIMBAD en vivo</span>
                  <h3>Consulta cualquier estrella</h3>
                  <p>
                    Además de las 51 estrellas curadas, puedes presionar <strong>NASA / SIMBAD</strong> para traer datos reales en vivo
                    de estrellas con exoplanetas (<code>HD 209458</code>, <code>Kepler-22</code>, <code>WASP-12</code>) o cualquier estrella brillante.
                  </p>
                </div>
              </div>

              <div className="interactive-box quiz-box">
                <div className="interactive-box-header">
                  <Sparkles size={17} />
                  <strong>Comprobación rápida (3 preguntas):</strong>
                </div>

                <div className="quiz-list">
                  {QUIZ_QUESTIONS.map((item, qIdx) => {
                    const picked = quizAnswers[qIdx];
                    const answered = picked !== undefined;
                    const isRight = picked === item.correct;
                    return (
                      <div key={qIdx} className="quiz-item">
                        <p className="quiz-question">
                          <strong>{qIdx + 1}.</strong> {item.q}
                        </p>
                        <div className="quiz-options">
                          {item.options.map((opt, oIdx) => {
                            let stateCls = '';
                            if (answered) {
                              if (oIdx === item.correct) stateCls = 'correct';
                              else if (oIdx === picked) stateCls = 'wrong';
                            }
                            return (
                              <button
                                key={opt}
                                type="button"
                                className={`quiz-opt-btn ${stateCls}`}
                                onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {answered && (
                          <div className={`quiz-feedback ${isRight ? 'ok' : 'no'}`}>
                            {isRight ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                            <span>{item.explain}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="slide-finish-cta">
                <Link to="/analyzer" className="btn-finish-primary">
                  Ir al Analizador Espectral <ArrowRight size={18} />
                </Link>
                <Link to="/database" className="btn-finish-secondary">
                  Explorar Diagrama H-R y Catálogo
                </Link>
              </div>
            </div>
          )}

          {/* Slide Navigation Footer */}
          <div className="slide-controls-footer">
            <button
              type="button"
              className="slide-nav-btn"
              onClick={goPrev}
              disabled={slideIndex === 0}
            >
              <ChevronLeft size={18} />
              Anterior
            </button>

            <div className="slide-dots" aria-hidden="true">
              {SLIDE_META.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  className={`slide-dot ${slideIndex === idx ? 'active' : ''}`}
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Ir a diapositiva ${idx + 1}`}
                />
              ))}
            </div>

            {slideIndex < totalSlides - 1 ? (
              <button type="button" className="slide-nav-btn primary" onClick={goNext}>
                Siguiente
                <ChevronRight size={18} />
              </button>
            ) : (
              <Link to="/analyzer" className="slide-nav-btn primary">
                Analizar
                <ArrowRight size={18} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DidacticGuide;
