/**
 * Fundamental physical and nominal solar constants.
 * Sources:
 * - CODATA 2018 / SI 2019 exact definitions (NIST)
 * - IAU 2015 Resolution B3 (Prša et al. 2016, AJ 152, 41)
 */
export const CONSTANTS = {
  /** Planck constant (J s) - exact SI 2019 */
  h: 6.62607015e-34,
  /** Speed of light in vacuum (m s^-1) - exact SI 2019 */
  c: 299792458,
  /** Speed of light in km s^-1 */
  cKmS: 299792.458,
  /** Boltzmann constant (J K^-1) - exact SI 2019 */
  kB: 1.380649e-23,
  /** Stefan-Boltzmann constant (W m^-2 K^-4) */
  sigmaSB: 5.670374419e-8,
  /** Wien's displacement constant (m K) */
  wienB: 2.897771955e-3,
  /** Wien's displacement constant in (nm K) */
  wienBNmK: 2.897771955e6,
  /** Gravitational constant (m^3 kg^-1 s^-2) - CODATA 2018 */
  G: 6.67430e-11,

  /** IAU 2015 nominal solar effective temperature (K) */
  solarTeffK: 5772,
  /** IAU 2015 nominal solar luminosity (W) */
  solarLuminosityW: 3.828e26,
  /** IAU 2015 nominal solar radius (m) */
  solarRadiusM: 6.957e8,
  /** IAU 2015 nominal solar mass parameter GM_sun (m^3 s^-2) */
  solarGM: 1.3271244e20,
  /** Solar mass derived from GM_sun / G (kg) */
  solarMassKg: 1.98840987e30,
  /** IAU 2015 nominal solar bolometric magnitude */
  solarMbol: 4.74,
  /** Solar surface gravity log10(g [cm s^-2]) */
  solarLogG: 4.438,

  /** Parsec to light-years (IAU 2012 exact au & Julian year) */
  pcToLy: 3.261563777,
  /** Parsec in meters */
  pcToM: 3.0856775814913673e16,
  /** Astronomical unit in meters */
  auToM: 1.495978707e11,
} as const;
