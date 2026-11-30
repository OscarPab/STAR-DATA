# StarSpectra

[![CI](https://github.com/OscarPab/STAR-DATA/actions/workflows/ci.yml/badge.svg)](https://github.com/OscarPab/STAR-DATA/actions/workflows/ci.yml)
[![License: BSD-3-Clause](https://img.shields.io/badge/License-BSD_3--Clause-blue.svg)](LICENSE)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24679593.svg)](https://doi.org/10.5281/zenodo.24679593)

**StarSpectra** is an open-source computational stellar spectroscopy platform and modular TypeScript astrophysics library deployed at **[star-data.vercel.app](https://star-data.vercel.app/)**.

It enables researchers, students, and educators to ingest 1D stellar optical spectra (CSV, TSV, ASCII, or IEEE float32/float64 FITS), fit Planck blackbody continua with uncertainty estimation, measure absorption-line equivalent widths (EW) and relativistic Doppler radial velocities against NIST Atomic Spectra Database transitions, derive fundamental stellar parameters via Stefan–Boltzmann and parallax relations, and query live Virtual Observatory TAP services (**NASA Exoplanet Archive** and **SIMBAD/CDS**) directly from the browser.

---

## Key Capabilities

- **Planck Blackbody & Wien Analysis (`src/physics/blackbody.ts`)**: Weighted least-squares blackbody fitting ($B_\lambda(T_{\mathrm{eff}})$) with analytical scale projection, golden-section refinement, curvature-based $\sigma_{T_{\mathrm{eff}}}$ uncertainty estimation, Wien peak $\lambda_{\max}$, and Ballesteros (2012) $(B-V)$ photometric temperature estimation.
- **Line Spectroscopy & Doppler Velocimetry (`src/physics/spectroscopy.ts`)**: Pseudo-continuum normalization, Voigt-profile synthetic spectra, parabolic sub-pixel line centroiding, relativistic Doppler radial velocity ($v_r \pm \sigma_{v_r}$), trapezoidal equivalent width ($EW \pm \sigma_{EW}$, Cayrel uncertainty approximation), and FWHM measurement against curated NIST ASD lines (including TiO molecular bands for M stars and He I/II lines for O/B stars).
- **1D Spectrum Parsers**: Client-side ingestion of tabular spectra (`.csv`, `.tsv`, `.txt`, `.dat`) with automatic Ångström-to-nanometer detection, plus a lightweight binary **1D FITS** parser (`BITPIX = -32 / -64`, `CRVAL1`, `CDELT1`/`CD1_1`, `DC-FLAG`).
- **Astrophysical Parameter Derivation (`src/physics/stellarParams.ts`)**: Trigonometric parallax-to-distance conversion with Gaussian error propagation, absolute visual magnitude $M_V$, Torres (2010) bolometric correction $BC_V(T_{\mathrm{eff}})$, Stefan–Boltzmann radius/luminosity relations, and surface gravity $\log g$ using IAU 2015 Resolution B3 nominal solar constants.
- **Verified Reference Catalog + Live VO/TAP APIs**:
  - Curated catalog of **51 unique reference stars** spanning O, B, A, F, G, K, M, and white dwarf (D) classes — including the **Sun (IAU 2015)**, Gaia FGK Benchmark Stars, and notable exoplanet hosts — each with numeric uncertainties and peer-reviewed references.
  - Real-time ADQL queries to **SIMBAD TAP (CDS Strasbourg)** and **NASA Exoplanet Archive TAP (Caltech/IPAC)** over HTTPS/CORS.
  - Interactive **Hertzsprung–Russell (H-R) Diagram** and reproducible **CSV / JSON** export.

---

## Local Installation & Usage

### Prerequisites
- Node.js $\ge$ 18 (tested on Node.js 20 and 22)
- npm $\ge$ 9

### Setup
```bash
git clone https://github.com/OscarPab/STAR-DATA.git
cd STAR-DATA
npm install
npm run dev
```

### Verification & Tests
Run TypeScript type checking, the Vitest unit and physical validation test suite (benchmarked against IAU 2015 Solar constants, Vega, Sirius, Proxima Centauri, and synthetic Doppler-shifted spectra), and production build:

```bash
npm run typecheck
npm test
npm run build
```

### Programmatic Usage of the Physics Core
The astrophysical engine in `src/physics/` is completely decoupled from React and can be imported directly in TypeScript/Node workflows:

```ts
import {
  synthesizeStellarSpectrum,
  normalizeContinuum,
  fitBlackbodyTemperature,
  measureSpectralLine,
  ATOMIC_LINES,
} from './src/physics';

const spec = synthesizeStellarSpectrum(5772, { radialVelocityKmS: -110.5, resolutionR: 3500 });
const { continuum, normalizedFluxes } = normalizeContinuum(spec.wavelengthsNm, spec.fluxes);
const fit = fitBlackbodyTemperature(spec.wavelengthsNm, continuum);
const hAlpha = ATOMIC_LINES.find((l) => l.name === 'Hα')!;
const line = measureSpectralLine(spec.wavelengthsNm, normalizedFluxes, hAlpha);

console.log(`Teff = ${fit.temperatureK.toFixed(0)} ± ${fit.temperatureErrK.toFixed(0)} K`);
console.log(`Hα radial velocity = ${line?.radialVelocityKmS.toFixed(1)} km/s, EW = ${line?.equivalentWidthNm.toFixed(3)} nm`);
```

---

## Repository Structure

```text
src/
├── physics/            # Decoupled scientific engine (constants, Planck, Voigt, FITS/CSV, stellarParams)
├── services/           # Live Virtual Observatory TAP clients (SIMBAD & NASA Exoplanet Archive)
├── utils/              # Curated star catalog & CSV/JSON exporters
├── components/         # Interactive SpectrumAnalyzer, HRDiagram, StarSearch, layout components
├── pages/              # Home, StarDatabase (Catalog + H-R), About
└── types/              # Strict TypeScript scientific data interfaces
tests/
└── physics.test.ts     # Unit tests & physical validation against reference benchmark stars
paper/
├── paper.md            # JOSS manuscript
└── paper.bib           # BibTeX references
```

---

## Data Provenance & Acknowledgments

StarSpectra integrates and cites public astronomical standards and archives:
- **IAU 2015 Resolution B3** nominal solar constants (Prša et al., 2016)
- **SIMBAD Astronomical Database** (Wenger et al., 2000; CDS Strasbourg)
- **NASA Exoplanet Archive** (Akeson et al., 2013; Caltech/IPAC)
- **NIST Atomic Spectra Database** (Kramida et al., 2023)
- **Gaia DR3 & Gaia FGK Benchmark Stars** (Gaia Collaboration, 2023; Heiter et al., 2015)

---

## License & Citation

StarSpectra is released under the **BSD-3-Clause License** (see [LICENSE](LICENSE)). You are free to use, modify, and redistribute this software provided that the copyright notice and attribution to **Oscar Pablo Morales Zúñiga (`OscarPab`, BUAP / UVEG)** are preserved.

If you use StarSpectra in academic work, please cite it using the metadata in [CITATION.cff](CITATION.cff):

```bibtex
@software{MoralesZuniga_StarSpectra_2026,
  author  = {Morales Z{\'u}{\~n}iga, Oscar Pablo},
  title   = {{StarSpectra: Open-Source Computational Stellar Spectroscopy and Astrophysical Parameter Analysis}},
  year    = {2026},
  version = {2.2.0},
  publisher = {Zenodo},
  doi     = {10.5281/zenodo.24679593},
  url     = {https://github.com/OscarPab/STAR-DATA},
  license = {BSD-3-Clause}
}
```
