export interface Star {
  id: string;
  name: string;
  bayerName?: string;
  commonName?: string;
  constellation: string;
  type: string;
  temperature: string;
  magnitude: number;
  distance: string;
  mass: string;
  radius: string;
  luminosity: string;
  age: string;
  elements: string[];
  composition: Record<string, number>;
  spectralClass: 'O' | 'B' | 'A' | 'F' | 'G' | 'K' | 'M';
  evolutionStage: 'main-sequence' | 'giant' | 'supergiant' | 'white-dwarf' | 'subgiant';
  coordinates: {
    rightAscension: string;
    declination: string;
  };
  description: string;
  source: string;
}

export const STAR_DATABASE: Star[] = [
  // Estrellas brillantes (primeras 20 como ejemplo, completa hasta 100)
  {
    id: 'sirius',
    name: 'Sirius',
    bayerName: 'α Canis Majoris',
    commonName: 'Dog Star',
    constellation: 'Canis Major',
    type: 'A1V',
    temperature: '9,940 K',
    magnitude: -1.46,
    distance: '8.6 años luz',
    mass: '2.02 M☉',
    radius: '1.71 R☉',
    luminosity: '25.4 L☉',
    age: '2-3×10^8 años',
    elements: ['H', 'He', 'Fe', 'Ca', 'Mg', 'Si', 'Na', 'Al', 'Ni', 'Cr'],
    composition: { hydrogen: 73.4, helium: 24.8, iron: 0.6, calcium: 0.5, magnesium: 0.4, silicon: 0.2, others: 0.1 },
    spectralClass: 'A',
    evolutionStage: 'main-sequence',
    coordinates: { rightAscension: '06h 45m 08.9s', declination: '-16° 42′ 58″' },
    description: 'La estrella más brillante del cielo nocturno, sistema binario con una enana blanca.',
    source: 'Base de Datos StarSpectra'
  },
  {
  id: 'sirius',
  name: 'Sirius',
  bayerName: 'α Canis Majoris',
  commonName: 'Dog Star',
  constellation: 'Canis Major',
  type: 'A1V',
  temperature: '9,940 K',
  magnitude: -1.46,
  distance: '8.6 años luz',
  mass: '2.02 M☉',
  radius: '1.71 R☉',
  luminosity: '25.4 L☉',
  age: '2-3×10^8 años',
  elements: ['H', 'He', 'Fe', 'Ca', 'Mg', 'Si', 'Na', 'Al', 'Ni', 'Cr'],
  composition: { hydrogen: 73.4, helium: 24.8, iron: 0.6, calcium: 0.5, magnesium: 0.4, silicon: 0.2, others: 0.1 },
  spectralClass: 'A',
  evolutionStage: 'main-sequence',
  coordinates: { rightAscension: '06h 45m 08.9s', declination: '-16° 42′ 58″' },
  description: 'La estrella más brillante del cielo nocturno, sistema binario con una enana blanca.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'canopus',
  name: 'Canopus',
  bayerName: 'α Carinae',
  constellation: 'Carina',
  type: 'A9II',
  temperature: '7,350 K',
  magnitude: -0.74,
  distance: '310 años luz',
  mass: '8.0 M☉',
  radius: '71 R☉',
  luminosity: '10,700 L☉',
  age: '2.6×10^7 años',
  elements: ['H', 'He', 'C', 'O', 'Fe', 'Mg', 'Si', 'Ca', 'Ti', 'Sc'],
  composition: { hydrogen: 72.0, helium: 25.5, carbon: 1.0, oxygen: 0.8, iron: 0.4, others: 0.3 },
  spectralClass: 'A',
  evolutionStage: 'giant',
  coordinates: { rightAscension: '06h 23m 57.1s', declination: '-52° 41′ 45″' },
  description: 'La segunda estrella más brillante, supergigante blanco-amarilla.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'alpha-centauri-a',
  name: 'Rigil Kentaurus A',
  bayerName: 'α Centauri A',
  constellation: 'Centaurus',
  type: 'G2V',
  temperature: '5,790 K',
  magnitude: 0.01,
  distance: '4.37 años luz',
  mass: '1.10 M☉',
  radius: '1.22 R☉',
  luminosity: '1.52 L☉',
  age: '4.85×10^9 años',
  elements: ['H', 'He', 'O', 'C', 'Fe', 'Ne', 'N', 'Si', 'Mg', 'S', 'Ca', 'Ni'],
  composition: { hydrogen: 73.46, helium: 24.85, oxygen: 0.77, carbon: 0.29, iron: 0.16, others: 0.47 },
  spectralClass: 'G',
  evolutionStage: 'main-sequence',
  coordinates: { rightAscension: '14h 39m 36.5s', declination: '-60° 50′ 02″' },
  description: 'Componente principal del sistema triple más cercano, similar al Sol.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'arcturus',
  name: 'Arcturus',
  bayerName: 'α Boötis',
  constellation: 'Boötes',
  type: 'K1.5III',
  temperature: '4,286 K',
  magnitude: -0.05,
  distance: '36.7 años luz',
  mass: '1.08 M☉',
  radius: '25.4 R☉',
  luminosity: '170 L☉',
  age: '7.1×10^9 años',
  elements: ['H', 'He', 'Fe', 'Ti', 'Ca', 'C', 'O', 'Si', 'Mg', 'Mn', 'Cr'],
  composition: { hydrogen: 71.5, helium: 26.8, iron: 0.8, titanium: 0.4, calcium: 0.3, others: 0.2 },
  spectralClass: 'K',
  evolutionStage: 'giant',
  coordinates: { rightAscension: '14h 15m 39.7s', declination: '+19° 10′ 57″' },
  description: 'Gigante naranja, una de las estrellas más brillantes del hemisferio norte.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'vega',
  name: 'Vega',
  bayerName: 'α Lyrae',
  constellation: 'Lyra',
  type: 'A0V',
  temperature: '9,600 K',
  magnitude: 0.03,
  distance: '25 años luz',
  mass: '2.14 M☉',
  radius: '2.36 R☉',
  luminosity: '40.1 L☉',
  age: '4.5×10^8 años',
  elements: ['H', 'He', 'Mg', 'Si', 'Fe', 'Ca', 'Al', 'Na', 'Ni', 'Cr'],
  composition: { hydrogen: 74.1, helium: 24.5, magnesium: 0.7, silicon: 0.4, iron: 0.2, others: 0.1 },
  spectralClass: 'A',
  evolutionStage: 'main-sequence',
  coordinates: { rightAscension: '18h 36m 56.3s', declination: '+38° 47′ 01″' },
  description: 'Estrella de referencia para calibración astronómica, rota rápidamente.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'capella',
  name: 'Capella',
  bayerName: 'α Aurigae',
  constellation: 'Auriga',
  type: 'G8III',
  temperature: '4,970 K',
  magnitude: 0.08,
  distance: '42.9 años luz',
  mass: '2.69 M☉',
  radius: '12.2 R☉',
  luminosity: '78.5 L☉',
  age: '5.9×10^8 años',
  elements: ['H', 'He', 'Fe', 'Ca', 'Si', 'Mg', 'Na', 'Al', 'Ni', 'Ti'],
  composition: { hydrogen: 72.8, helium: 25.5, iron: 0.7, calcium: 0.4, silicon: 0.3, others: 0.3 },
  spectralClass: 'G',
  evolutionStage: 'giant',
  coordinates: { rightAscension: '05h 16m 41.4s', declination: '+45° 59′ 53″' },
  description: 'Sistema estelar cuádruple, gigante amarilla binaria.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'rigel',
  name: 'Rigel',
  bayerName: 'β Orionis',
  constellation: 'Orion',
  type: 'B8Ia',
  temperature: '12,100 K',
  magnitude: 0.18,
  distance: '860 años luz',
  mass: '21 M☉',
  radius: '78.9 R☉',
  luminosity: '120,000 L☉',
  age: '8×10^6 años',
  elements: ['H', 'He', 'C', 'N', 'O', 'Si', 'Mg', 'Fe', 'Ne', 'S'],
  composition: { hydrogen: 70.5, helium: 28.0, carbon: 0.8, nitrogen: 0.3, oxygen: 0.2, others: 0.2 },
  spectralClass: 'B',
  evolutionStage: 'supergiant',
  coordinates: { rightAscension: '05h 14m 32.3s', declination: '-08° 12′ 06″' },
  description: 'Supergigante azul-blanca, una de las más luminosas de la galaxia.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'procyon',
  name: 'Procyon',
  bayerName: 'α Canis Minoris',
  constellation: 'Canis Minor',
  type: 'F5IV-V',
  temperature: '6,530 K',
  magnitude: 0.34,
  distance: '11.46 años luz',
  mass: '1.50 M☉',
  radius: '2.05 R☉',
  luminosity: '6.9 L☉',
  age: '1.9×10^9 años',
  elements: ['H', 'He', 'Fe', 'Si', 'Mg', 'Ca', 'Na', 'Al', 'Ni', 'Cr'],
  composition: { hydrogen: 73.8, helium: 24.7, iron: 0.6, silicon: 0.3, magnesium: 0.2, others: 0.4 },
  spectralClass: 'F',
  evolutionStage: 'main-sequence',
  coordinates: { rightAscension: '07h 39m 18.1s', declination: '+05° 13′ 30″' },
  description: 'Subgigante blanco-amarilla con una compañera enana blanca.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'betelgeuse',
  name: 'Betelgeuse',
  bayerName: 'α Orionis',
  constellation: 'Orion',
  type: 'M1I',
  temperature: '3,500 K',
  magnitude: 0.5,
  distance: '640 años luz',
  mass: '11.6 M☉',
  radius: '887 R☉',
  luminosity: '126,000 L☉',
  age: '8×10^6 años',
  elements: ['H', 'He', 'C', 'O', 'Fe', 'Si', 'Mg', 'Ti', 'Ca', 'Na'],
  composition: { hydrogen: 67.8, helium: 29.2, carbon: 1.5, oxygen: 1.0, iron: 0.2, others: 0.3 },
  spectralClass: 'M',
  evolutionStage: 'supergiant',
  coordinates: { rightAscension: '05h 55m 10.3s', declination: '+07° 24′ 25″' },
  description: 'Supergigante roja, variable semirregular, candidata a supernova.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'achernar',
  name: 'Achernar',
  bayerName: 'α Eridani',
  constellation: 'Eridanus',
  type: 'B3Vpe',
  temperature: '15,000 K',
  magnitude: 0.46,
  distance: '139 años luz',
  mass: '6.1 M☉',
  radius: '7.3 R☉',
  luminosity: '3,150 L☉',
  age: '1.3×10^8 años',
  elements: ['H', 'He', 'C', 'N', 'O', 'Si', 'Mg', 'Fe', 'Ne', 'Al'],
  composition: { hydrogen: 71.0, helium: 27.5, carbon: 0.8, nitrogen: 0.3, oxygen: 0.2, others: 0.2 },
  spectralClass: 'B',
  evolutionStage: 'main-sequence',
  coordinates: { rightAscension: '01h 37m 42.8s', declination: '-57° 14′ 12″' },
  description: 'Estrella Be, rota extremadamente rápido, forma achatada.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'hadar',
  name: 'Hadar',
  bayerName: 'β Centauri',
  constellation: 'Centaurus',
  type: 'B1III',
  temperature: '25,000 K',
  magnitude: 0.61,
  distance: '390 años luz',
  mass: '10.7 M☉',
  radius: '8.6 R☉',
  luminosity: '41,000 L☉',
  age: '1.4×10^7 años',
  elements: ['H', 'He', 'C', 'N', 'O', 'Si', 'Mg', 'Fe', 'Ne', 'S'],
  composition: { hydrogen: 70.0, helium: 28.5, carbon: 0.7, nitrogen: 0.3, oxygen: 0.2, others: 0.3 },
  spectralClass: 'B',
  evolutionStage: 'giant',
  coordinates: { rightAscension: '14h 03m 49.4s', declination: '-60° 22′ 23″' },
  description: 'Gigante azul-blanca, una de las más masivas conocidas.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'altair',
  name: 'Altair',
  bayerName: 'α Aquilae',
  constellation: 'Aquila',
  type: 'A7V',
  temperature: '7,700 K',
  magnitude: 0.76,
  distance: '16.7 años luz',
  mass: '1.79 M☉',
  radius: '1.63 R☉',
  luminosity: '10.6 L☉',
  age: '1.2×10^9 años',
  elements: ['H', 'He', 'Fe', 'Ca', 'Mg', 'Si', 'Ti', 'Al', 'Na', 'Cr'],
  composition: { hydrogen: 73.8, helium: 24.9, iron: 0.7, calcium: 0.3, magnesium: 0.2, others: 0.1 },
  spectralClass: 'A',
  evolutionStage: 'main-sequence',
  coordinates: { rightAscension: '19h 50m 47.0s', declination: '+08° 52′ 06″' },
  description: 'Una de las estrellas del Triángulo de Verano, rota rápidamente.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'aldebaran',
  name: 'Aldebaran',
  bayerName: 'α Tauri',
  commonName: "Bull's Eye",
  constellation: 'Taurus',
  type: 'K5III',
  temperature: '3,910 K',
  magnitude: 0.85,
  distance: '65.3 años luz',
  mass: '1.16 M☉',
  radius: '44.2 R☉',
  luminosity: '518 L☉',
  age: '6.4×10^9 años',
  elements: ['H', 'He', 'Fe', 'Ti', 'Ca', 'C', 'O', 'Si', 'Mg', 'Mn', 'Cr', 'Ba'],
  composition: { hydrogen: 70.2, helium: 27.5, iron: 0.9, titanium: 0.6, calcium: 0.4, others: 0.4 },
  spectralClass: 'K',
  evolutionStage: 'giant',
  coordinates: { rightAscension: '04h 35m 55.2s', declination: '+16° 30′ 33″' },
  description: 'Gigante roja anaranjada, el ojo de la constelación de Tauro.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'spica',
  name: 'Spica',
  bayerName: 'α Virginis',
  constellation: 'Virgo',
  type: 'B1III-IV',
  temperature: '22,400 K',
  magnitude: 0.98,
  distance: '250 años luz',
  mass: '11.4 M☉',
  radius: '7.4 R☉',
  luminosity: '20,500 L☉',
  age: '1.25×10^7 años',
  elements: ['H', 'He', 'C', 'N', 'O', 'Si', 'Mg', 'Fe', 'Ne', 'Al'],
  composition: { hydrogen: 70.8, helium: 27.7, carbon: 0.7, nitrogen: 0.3, oxygen: 0.2, others: 0.3 },
  spectralClass: 'B',
  evolutionStage: 'subgiant',
  coordinates: { rightAscension: '13h 25m 11.6s', declination: '-11° 09′ 41″' },
  description: 'Estrella binaria, la más brillante de Virgo, de tipo variable Beta Cephei.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'antares',
  name: 'Antares',
  bayerName: 'α Scorpii',
  commonName: 'Heart of the Scorpion',
  constellation: 'Scorpius',
  type: 'M1.5Iab-Ib',
  temperature: '3,660 K',
  magnitude: 0.91,
  distance: '550 años luz',
  mass: '12.4 M☉',
  radius: '680 R☉',
  luminosity: '75,900 L☉',
  age: '1.2×10^7 años',
  elements: ['H', 'He', 'C', 'O', 'Fe', 'Si', 'Mg', 'Ti', 'Ca', 'Na', 'Ba'],
  composition: { hydrogen: 68.5, helium: 28.8, carbon: 1.3, oxygen: 0.9, iron: 0.2, others: 0.3 },
  spectralClass: 'M',
  evolutionStage: 'supergiant',
  coordinates: { rightAscension: '16h 29m 24.5s', declination: '-26° 25′ 55″' },
  description: 'Supergigante roja, una de las estrellas más grandes conocidas.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'pollux',
  name: 'Pollux',
  bayerName: 'β Geminorum',
  constellation: 'Gemini',
  type: 'K0III',
  temperature: '4,666 K',
  magnitude: 1.14,
  distance: '33.8 años luz',
  mass: '1.91 M☉',
  radius: '8.8 R☉',
  luminosity: '43 L☉',
  age: '7.24×10^8 años',
  elements: ['H', 'He', 'Fe', 'Ti', 'Ca', 'C', 'O', 'Si', 'Mg', 'Mn'],
  composition: { hydrogen: 71.8, helium: 26.5, iron: 0.8, titanium: 0.4, calcium: 0.3, others: 0.2 },
  spectralClass: 'K',
  evolutionStage: 'giant',
  coordinates: { rightAscension: '07h 45m 18.9s', declination: '+28° 01′ 34″' },
  description: 'Gigante naranja, conocida por tener un exoplaneta confirmado.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'fomalhaut',
  name: 'Fomalhaut',
  bayerName: 'α Piscis Austrini',
  constellation: 'Piscis Austrinus',
  type: 'A3V',
  temperature: '8,590 K',
  magnitude: 1.16,
  distance: '25 años luz',
  mass: '1.92 M☉',
  radius: '1.84 R☉',
  luminosity: '16.6 L☉',
  age: '4.4×10^8 años',
  elements: ['H', 'He', 'Fe', 'Ca', 'Mg', 'Si', 'Al', 'Na', 'Ni'],
  composition: { hydrogen: 73.9, helium: 24.7, iron: 0.5, calcium: 0.4, magnesium: 0.3, others: 0.2 },
  spectralClass: 'A',
  evolutionStage: 'main-sequence',
  coordinates: { rightAscension: '22h 57m 39.0s', declination: '-29° 37′ 20″' },
  description: 'Estrella joven con un prominente disco de polvo y posibles planetas.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'deneb',
  name: 'Deneb',
  bayerName: 'α Cygni',
  constellation: 'Cygnus',
  type: 'A2Ia',
  temperature: '8,525 K',
  magnitude: 1.25,
  distance: '2,615 años luz',
  mass: '19 M☉',
  radius: '203 R☉',
  luminosity: '196,000 L☉',
  age: '1×10^7 años',
  elements: ['H', 'He', 'C', 'N', 'O', 'Si', 'Mg', 'Fe', 'Ne', 'S'],
  composition: { hydrogen: 70.0, helium: 28.5, carbon: 0.7, nitrogen: 0.3, oxygen: 0.2, others: 0.3 },
  spectralClass: 'A',
  evolutionStage: 'supergiant',
  coordinates: { rightAscension: '20h 41m 25.9s', declination: '+45° 16′ 49″' },
  description: 'Una de las estrellas más luminosas conocidas, supergigante blanca.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'regulus',
  name: 'Regulus',
  bayerName: 'α Leonis',
  commonName: 'Heart of the Lion',
  constellation: 'Leo',
  type: 'B7V',
  temperature: '12,460 K',
  magnitude: 1.35,
  distance: '79.3 años luz',
  mass: '3.8 M☉',
  radius: '3.09 R☉',
  luminosity: '288 L☉',
  age: '1×10^9 años',
  elements: ['H', 'He', 'C', 'N', 'O', 'Si', 'Mg', 'Fe', 'Al'],
  composition: { hydrogen: 72.5, helium: 26.0, carbon: 0.7, nitrogen: 0.3, oxygen: 0.2, others: 0.3 },
  spectralClass: 'B',
  evolutionStage: 'main-sequence',
  coordinates: { rightAscension: '10h 08m 22.3s', declination: '+11° 58′ 02″' },
  description: 'Estrella azul-blanca que rota extremadamente rápido.',
  source: 'Base de Datos StarSpectra'
},
{
  id: 'castor',
  name: 'Castor',
  bayerName: 'α Geminorum',
  constellation: 'Gemini',
  type: 'A1V',
  temperature: '10,286 K',
  magnitude: 1.58,
  distance: '51 años luz',
  mass: '2.15 M☉',
  radius: '2.3 R☉',
  luminosity: '30 L☉',
  age: '3.7×10^8 años',
  elements: ['H', 'He', 'Fe', 'Ca', 'Mg', 'Si', 'Al', 'Na', 'Cr'],
  composition: { hydrogen: 73.5, helium: 24.9, iron: 0.5, calcium: 0.4, magnesium: 0.3, others: 0.4 },
  spectralClass: 'A',
  evolutionStage: 'main-sequence',
  coordinates: { rightAscension: '07h 34m 35.9s', declination: '+31° 53′ 18″' },
  description: 'Sistema estelar sextuple, uno de los más complejos conocidos.',
  source: 'Base de Datos StarSpectra'
},
  {
    id: 'canopus',
    name: 'Canopus',
    bayerName: 'α Carinae',
    constellation: 'Carina',
    type: 'A9II',
    temperature: '7,350 K',
    magnitude: -0.74,
    distance: '310 años luz',
    mass: '8.0 M☉',
    radius: '71 R☉',
    luminosity: '10,700 L☉',
    age: '2.6×10^7 años',
    elements: ['H', 'He', 'C', 'O', 'Fe', 'Mg', 'Si', 'Ca', 'Ti', 'Sc'],
    composition: { hydrogen: 72.0, helium: 25.5, carbon: 1.0, oxygen: 0.8, iron: 0.4, others: 0.3 },
    spectralClass: 'A',
    evolutionStage: 'giant',
    coordinates: { rightAscension: '06h 23m 57.1s', declination: '-52° 41′ 45″' },
    description: 'La segunda estrella más brillante, supergigante blanco-amarilla.',
    source: 'Base de Datos StarSpectra'
  },
  // ... continúa agregando 98 estrellas más
];

// Función de búsqueda
export function searchStarInDatabase(starName: string): Star | null {
  const searchName = starName.toLowerCase().trim();
  
  const star = STAR_DATABASE.find(s => 
    s.name.toLowerCase() === searchName ||
    s.bayerName?.toLowerCase() === searchName ||
    s.commonName?.toLowerCase() === searchName ||
    s.name.toLowerCase().includes(searchName) ||
    s.bayerName?.toLowerCase().includes(searchName)
  );
  
  return star || null;
}

export function getAllStars(): Star[] {
  return STAR_DATABASE;
}

export function getStarsBySpectralClass(spectralClass: string): Star[] {
  return STAR_DATABASE.filter(star => star.spectralClass === spectralClass);
}

export function getStarsByConstellation(constellation: string): Star[] {
  return STAR_DATABASE.filter(star => 
    star.constellation.toLowerCase() === constellation.toLowerCase()
  );
}

export function getStarCount(): number {
  return STAR_DATABASE.length;
}

export function getDatabaseStats() {
  const stars = getAllStars();
  return {
    total: stars.length,
    spectralClasses: Array.from(new Set(stars.map(s => s.spectralClass))).length,
    elements: Array.from(new Set(stars.flatMap(s => s.elements))).length,
    constellations: Array.from(new Set(stars.map(s => s.constellation))).length,
    avgMagnitude: stars.reduce((acc, s) => acc + s.magnitude, 0) / stars.length
  };
}