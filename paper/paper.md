---
title: 'StarSpectra: A Browser-Native Computational Stellar Spectroscopy and Astrophysical Parameter Analysis Platform'
tags:
  - TypeScript
  - astronomy
  - astrophysics
  - stellar spectroscopy
  - blackbody fitting
  - Virtual Observatory
  - Progressive Web App
authors:
  - name: Oscar Pablo Morales Zúñiga
    orcid: 0009-0006-0860-2809
    affiliation: "1, 2"
affiliations:
  - name: Benemérita Universidad Autónoma de Puebla (BUAP), Puebla, Mexico
    index: 1
  - name: Universidad Virtual del Estado de Guanajuato (UVEG), Guanajuato, Mexico
    index: 2
date: 29 November 2026
bibliography: paper.bib
---

# Summary

**StarSpectra** is an open-source, browser-native computational stellar spectroscopy platform, Progressive Web App (PWA), and modular TypeScript library for analyzing 1D optical stellar spectra and deriving fundamental astrophysical parameters. Deployed as a zero-installation web application (`https://star-data.vercel.app/`) and structured around a decoupled, unit-tested physics core (`src/physics/`), StarSpectra enables users to ingest real 1D spectra in CSV, TSV, ASCII, or binary FITS format, perform weighted least-squares Planck blackbody continuum fitting with uncertainty estimation, measure absorption-line equivalent widths and relativistic Doppler radial velocities with robust outlier rejection against curated NIST Atomic Spectra Database transitions, visualize stellar populations on an interactive Hertzsprung–Russell (H-R) diagram, and retrieve live astrometric and spectroscopic metadata from the SIMBAD and NASA Exoplanet Archive Table Access Protocol (TAP) services.

# Statement of Need

Quantitative stellar spectroscopy is a cornerstone of observational astrophysics, underlying the determination of effective temperatures ($T_{\mathrm{eff}}$), radial velocities ($v_r$), chemical compositions, and stellar evolutionary states. While mature Python-based ecosystems such as `Astropy` [@Astropy2022], `specutils` [@Earl2024], `iSpec` [@BlancoCuaresma2014], and `PyAstronomy` [@Czesla2019] provide comprehensive capabilities for large-scale spectroscopic reduction and radiative-transfer atmospheric synthesis, they require local Python environments, compiled dependencies, and scripting expertise. Conversely, existing web-based astronomy viewers typically act as static catalog lookup tables without client-side spectral fitting, uncertainty propagation, FITS ingestion, or interactive spectroscopic diagnostics.

StarSpectra bridges this gap by delivering a lightweight, reproducible, client-side spectroscopic analysis engine written in strict TypeScript and packaged as an installable offline-capable PWA. It is designed for rapid exploratory inspection of 1D optical spectra, cross-checking derived physical parameters against benchmark stars and live Virtual Observatory archives, and supporting accessible undergraduate and graduate astrophysics workflows without server-side infrastructure or installation barriers.

# State of the Field

In the astronomical software ecosystem, `specutils` [@Earl2024] and `Astropy` [@Astropy2022] remain the standard for scripted Python spectral pipelines, `iSpec` [@BlancoCuaresma2014] specializes in high-resolution synthetic spectral fitting and atmospheric parameter determination, and `VOSA` [@Bayo2008] provides server-side spectral energy distribution (SED) fitting. StarSpectra does not attempt to replace full radiative-transfer model-atmosphere synthesis codes; instead, it complements these tools by offering an immediately accessible, browser-native TypeScript library and interactive visual laboratory focused on optical 1D continuum fitting, line velocimetry, equivalent width integration, Stefan–Boltzmann parameter derivation, and live VO/TAP interoperability.

# Software Design and Physical Implementation

StarSpectra cleanly separates its scientific computation engine (`src/physics/`) from its Virtual Observatory clients (`src/services/`) and React 18 user interface (`src/components/`, `src/pages/`):

- **Physical Constants and Curated Benchmark Catalog**: Fundamental constants follow SI 2019 / CODATA 2018 definitions and IAU 2015 Resolution B3 nominal solar values ($T_{\mathrm{eff},\odot} = 5772\,\mathrm{K}$, $M_{\mathrm{bol},\odot} = 4.74$) [@Prsa2016]. A curated catalog of 51 unique reference stars spanning MK classes O through M plus white dwarfs (D)—including the Sun, Gaia FGK Benchmark Stars [@Heiter2015], and notable exoplanet hosts—provides numeric parameters with uncertainties and peer-reviewed bibliographic references.
- **Planck Blackbody Continuum Fitting**: `fitBlackbodyTemperature` fits scaled Planck spectral radiance $B_\lambda(\lambda, T_{\mathrm{eff}})$ to observed continua via analytical scale projection, coarse logarithmic grid bracketing, and golden-section refinement. Uncertainties $\sigma_{T_{\mathrm{eff}}}$ are estimated from the local curvature of $\chi^2(T)$, accompanied by Wien peak wavelength $\lambda_{\max}$ and Ballesteros (2012) photometric $(B-V)$ temperature estimates [@Ballesteros2012].
- **Line Measurement and Robust Doppler Velocimetry**: Using curated air and vacuum transitions from the NIST Atomic Spectra Database [@Kramida2023] and optical TiO molecular bands for cool M-type photospheres [@Gray2009], `measureSpectralLine` performs sub-pixel parabolic centroiding within a narrow blend-resistant window ($\pm 0.8\,\mathrm{nm}$), computes relativistic Doppler radial velocities $v_r$, and integrates equivalent widths ($EW$) with Cayrel-style uncertainty estimates. `robustRadialVelocity` combines multi-line velocities via median absolute deviation (MAD) outlier rejection to prevent unresolved doublets from biasing the global $v_r$.
- **1D Spectrum Ingestion and Reproducible Export**: `parseTabularSpectrum` ingests CSV/TSV/ASCII files with automatic Ångström-to-nanometer conversion, while `parseFits1DSpectrum` decodes standard IEEE `BITPIX = -32/-64` 1D FITS primary HDUs directly in browser memory via drag-and-drop or file selection. Spectra, filtered catalogs, and full analysis reports export directly to CSV and JSON.
- **Derived Physical Parameters and Live VO/TAP Interoperability**: `deriveStellarParameters` computes parallax distances with Gaussian error propagation, absolute magnitudes $M_V$, Torres (2010) bolometric corrections $BC_V(T_{\mathrm{eff}})$ [@Torres2010], Stefan–Boltzmann radii and luminosities, and surface gravities $\log g$. Live ADQL queries over HTTPS/CORS connect directly to SIMBAD TAP [@Wenger2000] and the NASA Exoplanet Archive TAP [@Akeson2013].

# Validation and Quality Control

StarSpectra ships with an automated `Vitest` suite (`tests/physics.test.ts`, 14 unit and physical validation tests) executed on every push via GitHub Actions CI. Tests verify recovery of $T_{\mathrm{eff}}$ to within $0.5\%$ across $3{,}500\text{–}22{,}000\,\mathrm{K}$ blackbody curves, recovery of synthetic Doppler radial velocities ($v_r = -110.5\,\mathrm{km\,s^{-1}}$), blend-resistant zero-velocity recovery for the Solar spectrum, binary 1D FITS decoding, temperature-dependent species activation (TiO vs. He I/II), and consistency against IAU 2015 Solar nominal constants, Vega, Sirius, and Proxima Centauri.

# Acknowledgements

This work makes use of public astronomical data standards and archives from the SIMBAD database (CDS, Strasbourg), the NASA Exoplanet Archive (Caltech/IPAC), the ESA Gaia mission, and the NIST Atomic Spectra Database.

# References
