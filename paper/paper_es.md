---
title: 'StarSpectra: Plataforma Web Nativa de Espectroscopía Estelar Computacional y Análisis de Parámetros Astrofísicos'
authors:
  - name: Oscar Pablo Morales Zúñiga
    orcid: 0009-0006-0860-2809
    affiliation: 'Benemérita Universidad Autónoma de Puebla (BUAP); Universidad Virtual del Estado de Guanajuato (UVEG)'
date: 29 de noviembre de 2026
license: BSD-3-Clause
repository: https://github.com/OscarPab/STAR-DATA
webapp: https://star-data.vercel.app/
---

# Resumen

**StarSpectra** es una plataforma científica de código abierto, aplicación web progresiva (PWA) y biblioteca modular en TypeScript diseñada para el análisis computacional de espectros estelares ópticos 1D y el cálculo de parámetros astrofísicos fundamentales directamente en el navegador. Desplegada sin requerir instalación (`https://star-data.vercel.app/`) y estructurada sobre un núcleo físico desacoplado y probado automáticamente (`src/physics/`), StarSpectra permite cargar espectros reales en formatos CSV, TSV, ASCII o FITS 1D binario, ajustar curvas de cuerpo negro de Planck por mínimos cuadrados ponderados con estimación de incertidumbre ($\sigma_{T_{\mathrm{eff}}}$), medir anchos equivalentes ($EW$) y velocidades radiales Doppler relativistas con rechazo robusto de valores atípicos frente a transiciones de la base de datos atómica del NIST, explorar poblaciones estelares en un diagrama interactivo de Hertzsprung–Russell (H-R) y consultar en tiempo real los servicios TAP del Observatorio Virtual de **SIMBAD (CDS)** y el **NASA Exoplanet Archive**.

# 1. Motivación y Declaración de Necesidad

La espectroscopía estelar cuantitativa constituye una herramienta central de la astrofísica observacional, pues permite inferir temperaturas efectivas ($T_{\mathrm{eff}}$), velocidades radiales ($v_r$), metalicidades ($[\mathrm{Fe/H}]$), gravedades superficiales ($\log g$) y estados evolutivos a partir de la radiación electromagnética emitida por las estrellas. Aunque ecosistemas consolidados en Python como `Astropy`, `specutils`, `iSpec` y `PyAstronomy` ofrecen capacidades extensas para la reducción masiva de espectros y la síntesis atmosférica por transferencia radiativa, su adopción exige configurar entornos locales de Python, dependencias compiladas y experiencia previa en programación científica. Por otro lado, los visores astronómicos web convencionales suelen limitarse a tablas estáticas sin ajuste espectral del lado del cliente, sin propagación de incertidumbres ni soporte para archivos FITS/CSV aportados por el usuario.

**StarSpectra** cubre este espacio proporcionando un motor ligero, reproducible y 100% ejecutable en el navegador en TypeScript estricto, empaquetado además como PWA instalable con funcionamiento sin conexión para su catálogo curado. Su diseño atiende simultáneamente dos necesidades: (1) inspección exploratoria rápida y verificación cruzada de parámetros físicos frente a estrellas de referencia y archivos VO/TAP en investigación, y (2) formación universitaria y divulgación rigurosa mediante tooltips explicativos y una guía didáctica integrada accesible a usuarios de todos los niveles.

# 2. Estado del Arte y Posicionamiento

Dentro del ecosistema de software astronómico, `Astropy` y `specutils` representan el estándar de facto para pipelines programáticos en Python; `iSpec` se especializa en ajuste de alta resolución con modelos atmosféricos sintéticos; y `VOSA` ofrece ajuste de distribuciones espectrales de energía (SED) en servidores remotos. StarSpectra no pretende sustituir códigos completos de transferencia radiativa 1D/3D (como Kurucz/ATLAS o MARCS), sino complementarlos mediante una biblioteca reutilizable en TypeScript y un laboratorio visual inmediato enfocado en ajuste óptico de continuo de Planck, velocimetría Doppler, integración de anchos equivalentes, relaciones de Stefan–Boltzmann e interoperabilidad directa con servicios TAP.

# 3. Arquitectura de Software e Implementación Física

El código fuente separa estrictamente el motor numérico (`src/physics/`), los clientes del Observatorio Virtual (`src/services/`) y la capa de visualización interactiva en React 18 (`src/components/`, `src/pages/`):

1. **Constantes Físicas y Catálogo de Referencia Curado:** Se emplean definiciones exactas SI 2019 / CODATA 2018 y los valores solares nominales de la Resolución IAU 2015 B3 ($T_{\mathrm{eff},\odot} = 5772\,\mathrm{K}$, $M_{\mathrm{bol},\odot} = 4.74$, $\log g_\odot = 4.438$). El catálogo local reúne **51 estrellas únicas** que abarcan las clases espectrales MK de O a M y enanas blancas (D) —incluyendo el Sol, estrellas de calibración *Gaia FGK Benchmark* y sistemas anfitriones de exoplanetas—, todas con parámetros numéricos, incertidumbres y referencias bibliográficas revisadas por pares.
2. **Ajuste de Cuerpo Negro de Planck y Ley de Wien:** `fitBlackbodyTemperature` ajusta la radiancia espectral de Planck escalada $\alpha B_\lambda(\lambda, T_{\mathrm{eff}})$ al pseudo-continuo observado mediante proyección analítica de escala, búsqueda en malla logarítmica y refinamiento por sección áurea. La incertidumbre $\sigma_{T_{\mathrm{eff}}}$ se estima a partir de la curvatura local de $\chi^2(T)$, complementada con el pico de Wien ($\lambda_{\max}$) y el estimador fotométrico $(B-V)$ de Ballesteros (2012).
3. **Medición de Líneas y Velocimetría Doppler Robusta:** A partir de longitudes de onda en aire y vacío del *NIST Atomic Spectra Database* y bandas moleculares ópticas de TiO para fotósferas frías tipo M, `measureSpectralLine` obtiene el centroide sub-píxel por interpolación parabólica dentro de una ventana estrecha resistente a mezclas ($\pm 0.8\,\mathrm{nm}$), calcula la velocidad radial relativista $v_r$ e integra el ancho equivalente ($EW$) por regla trapezoidal con estimación de incertidumbre tipo Cayrel. La función `robustRadialVelocity` combina múltiples líneas aplicando rechazo de valores atípicos basado en la desviación absoluta mediana (MAD), evitando que dobletes no resueltos sesguen la velocidad global.
4. **Ingesta de Espectros 1D y Exportación Reproducible:** `parseTabularSpectrum` lee archivos CSV, TSV y ASCII con detección y conversión automática de Ångströms a nanómetros, mientras que `parseFits1DSpectrum` decodifica archivos binarios **FITS 1D** estándar (`BITPIX = -32/-64`, `CRVAL1`, `CDELT1`/`CD1_1`, `DC-FLAG`) directamente en memoria del navegador mediante carga por arrastrar y soltar (*drag-and-drop*). Los espectros, catálogos filtrados y reportes de ajuste se exportan en CSV y JSON.
5. **Parámetros Derivados e Interoperabilidad VO/TAP en Vivo:** `deriveStellarParameters` calcula distancias a partir de paralajes con propagación gaussiana de errores, magnitudes absolutas $M_V$, correcciones bolométricas $BC_V(T_{\mathrm{eff}})$ (Torres 2010), radios y luminosidades por Stefan–Boltzmann y gravedades superficiales $\log g$. Las consultas ADQL en vivo vía HTTPS/CORS conectan directamente con **SIMBAD TAP** (CDS Estrasburgo) y el **NASA Exoplanet Archive TAP** (Caltech/IPAC).

# 4. Validación Física y Control de Calidad

El proyecto integra una suite automatizada de 14 pruebas unitarias y de validación física en `Vitest` (`tests/physics.test.ts`), ejecutada en cada actualización mediante **GitHub Actions CI** junto con verificación de tipos (`tsc --noEmit`) y compilación de producción (`vite build`). Las pruebas confirman:
- Recuperación de $T_{\mathrm{eff}}$ con error $< 0.5\%$ en curvas de cuerpo negro entre $3{,}500\,\mathrm{K}$ y $22{,}000\,\mathrm{K}$ ($R^2 > 0.999$).
- Recuperación de velocidades radiales Doppler en espectros sintéticos desplazados ($v_r = -110.5\,\mathrm{km\,s^{-1}}$) y estabilidad en $v_r \approx 0\,\mathrm{km\,s^{-1}}$ para el espectro solar con rechazo MAD de dobletes.
- Decodificación exacta de buffers binarios FITS 1D IEEE float32 y conversión automática de Ångströms a nanómetros en archivos CSV.
- Consistencia física contra valores de referencia publicados del Sol (IAU 2015), Vega, Sirius A y Proxima Centauri, así como activación térmica correcta de especies (TiO en supergigantes M frías; He I/II en estrellas O/B calientes).

# 5. Disponibilidad, Licencia y Agradecimientos

StarSpectra se distribuye como software libre bajo la licencia **BSD-3-Clause** (con atribución obligatoria y metadatos `CITATION.cff`) en `https://github.com/OscarPab/STAR-DATA`. Este trabajo utiliza datos y estándares públicos de SIMBAD (CDS), el NASA Exoplanet Archive (Caltech/IPAC), la misión Gaia (ESA) y la base de datos atómica del NIST.

# Referencias

Las referencias bibliográficas completas con DOI se encuentran en `paper/paper.bib` (Prša et al. 2016; Heiter et al. 2015; Wenger et al. 2000; Akeson et al. 2013; Kramida et al. 2023; Astropy Collaboration 2022; Earl et al. 2024; Blanco-Cuaresma et al. 2014; Bayo et al. 2008; Torres 2010; Ballesteros 2012; Gray & Corbally 2009).
