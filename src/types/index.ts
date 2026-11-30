export type SpectralClass = 'O' | 'B' | 'A' | 'F' | 'G' | 'K' | 'M' | 'D';

export type EvolutionStage =
  | 'main-sequence'
  | 'subgiant'
  | 'giant'
  | 'bright-giant'
  | 'supergiant'
  | 'white-dwarf';

export interface MeasuredValue {
  value: number;
  uncertainty?: number;
  unit: string;
  reference?: string;
}

export interface AtomicLine {
  /** Air wavelength in nanometers (NIST ASD) */
  wavelengthNm: number;
  /** Vacuum wavelength in nanometers */
  vacuumWavelengthNm?: number;
  /** Element full name (Spanish) */
  element: string;
  /** Chemical symbol (e.g. 'H', 'Fe', 'Ca') */
  symbol: string;
  /** Spectroscopic ion notation (e.g. 'H I', 'Ca II', 'TiO') */
  ion: string;
  /** Common transition name (e.g. 'Hα', 'Ca II K', 'Na I D₂') */
  name: string;
  /** Nominal relative optical depth weight (0–1) at optimal Teff */
  relativeStrength: number;
  /** Approximate Teff range (K) where the line is prominent in photospheres */
  minTempK: number;
  maxTempK: number;
  /** Reference source (e.g. NIST ASD) */
  reference: string;
}

export interface Spectrum {
  name: string;
  wavelengthsNm: number[];
  fluxes: number[];
  fluxErrors?: number[];
  source: string;
  resolutionR?: number;
  metadata?: Record<string, string | number>;
}

export interface BlackbodyFitResult {
  temperatureK: number;
  temperatureErrK: number;
  scale: number;
  wienPeakNm: number;
  reducedChi2: number;
  rSquared: number;
  fittedFluxes: number[];
}

export interface LineMeasurement {
  line: AtomicLine;
  restWavelengthNm: number;
  observedWavelengthNm: number;
  shiftNm: number;
  radialVelocityKmS: number;
  radialVelocityErrKmS: number;
  equivalentWidthNm: number;
  equivalentWidthErrNm: number;
  fwhmNm: number;
  depth: number;
  continuum: number;
  snr: number;
}

export interface DerivedPhysicalParams {
  wienPeakNm: number;
  distancePc?: MeasuredValue;
  distanceLy?: MeasuredValue;
  absoluteMagV?: MeasuredValue;
  bolometricCorrection?: number;
  luminositySolar?: MeasuredValue;
  radiusSolar?: MeasuredValue;
  surfaceGravityLogG?: MeasuredValue;
  spectralClassEstimate: SpectralClass;
}

export interface StarRecord {
  id: string;
  name: string;
  bayerName?: string;
  hdId?: string;
  hipId?: string;
  commonName?: string;
  constellation: string;
  spectralType: string;
  spectralClass: SpectralClass;
  evolutionStage: EvolutionStage;
  /** Effective temperature (K) */
  teffK: number;
  teffErrK?: number;
  /** Apparent Johnson V magnitude */
  magnitudeV: number;
  /** Johnson B - V color index */
  colorBV?: number;
  /** Trigonometric parallax in milliarcseconds (mas) */
  parallaxMas?: number;
  parallaxErrMas?: number;
  /** Distance in light-years */
  distanceLy: number;
  distanceErrLy?: number;
  /** Stellar mass in solar masses */
  massSolar?: number;
  massErrSolar?: number;
  /** Stellar radius in solar radii */
  radiusSolar?: number;
  radiusErrSolar?: number;
  /** Bolometric luminosity in solar luminosities */
  luminositySolar?: number;
  luminosityErrSolar?: number;
  /** Surface gravity log10(g [cm s^-2]) */
  logG?: number;
  logGErr?: number;
  /** Iron abundance [Fe/H] in dex relative to Solar */
  metallicityFeH?: number;
  metallicityErr?: number;
  /** Heliocentric/barycentric radial velocity (km/s) */
  radialVelocityKmS?: number;
  radialVelocityErrKmS?: number;
  /** Estimated age in Gyr */
  ageGyr?: number;
  coordinates: {
    rightAscension: string;
    declination: string;
    raDeg?: number;
    decDeg?: number;
  };
  /** Key detectable photospheric species */
  elements: string[];
  /** Photospheric mass fractions (X, Y, Z) when known or estimated */
  massFraction?: {
    X: number; // Hydrogen
    Y: number; // Helium
    Z: number; // Metals
    isEstimated?: boolean;
  };
  description: string;
  source: string;
  dataOrigin: 'local-curated' | 'simbad-tap' | 'nasa-exoplanet-archive';
  references: string[];
  /** Optional planetary host metadata from NASA Exoplanet Archive */
  exoplanetCount?: number;
}
