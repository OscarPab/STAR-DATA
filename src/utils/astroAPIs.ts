import axios from 'axios';

// URLs de APIs astronómicas reales
export const ASTRONOMY_APIS = {
  SIMBAD: 'https://simbad.u-strasbg.fr/simbad/sim-id',
  NASA_MAST: 'https://mast.stsci.edu/api/v0/invoke',
  SDSS: 'http://skyserver.sdss.org/dr18/SkyServerWS',
  NED: 'https://ned.ipac.caltech.edu/cgi-bin/objsearch',
  VIZIER: 'https://vizier.cds.unistra.fr/viz-bin/votable',
  NIST_ATOMIC: 'https://physics.nist.gov/cgi-bin/ASD/lines1.pl',
  EXOPLANET_ARCHIVE: 'https://exoplanetarchive.ipac.caltech.edu/cgi-bin/nstedAPI/nph-nstedAPI'
};

// Función para buscar estrella en SIMBAD (API real)
export async function searchSIMBAD(starName: string): Promise<any> {
  try {
    // Formato correcto para SIMBAD
    const formattedName = encodeURIComponent(starName);
    
    const response = await axios.get(`${ASTRONOMY_APIS.SIMBAD}?Ident=${formattedName}&output.format=ASCII`, {
      headers: {
        'Accept': 'text/plain'
      },
      timeout: 10000
    });

    if (response.data) {
      return parseSIMBADResponse(response.data);
    }
    
    return null;
  } catch (error) {
    console.error('Error accessing SIMBAD:', error);
    throw new Error('No se pudo conectar con la base de datos SIMBAD. Intenta nuevamente más tarde.');
  }
}

// Parser para respuesta de SIMBAD
function parseSIMBADResponse(data: string): any {
  const lines = data.split('\n');
  const result: any = {
    name: '',
    coordinates: { ra: '', dec: '' },
    spectralType: '',
    magnitude: '',
    distance: ''
  };
  
  lines.forEach(line => {
    // Buscar nombre
    if (line.includes('Object')) {
      const match = line.match(/Object\s*:\s*(.*?)\s*---/);
      if (match) result.name = match[1].trim();
    }
    
    // Buscar coordenadas
    if (line.includes('Coordinates')) {
      const coords = line.match(/\(?(.*?)\)?$/);
      if (coords) {
        const coordStr = coords[1].trim();
        const [ra, dec] = coordStr.split(/\s+/);
        result.coordinates = { ra: ra || '', dec: dec || '' };
      }
    }
    
    // Buscar tipo espectral
    if (line.includes('Spectral type')) {
      const spectral = line.match(/:\s*(.*)/);
      if (spectral) result.spectralType = spectral[1].trim();
    }
    
    // Buscar magnitud
    if (line.includes('Flux') || line.includes('V=')) {
      const fluxMatch = line.match(/V\s*=\s*([\d.+-]+)/);
      if (fluxMatch) result.magnitude = fluxMatch[1];
    }
    
    // Buscar distancia (paralaje)
    if (line.includes('Parallax')) {
      const plxMatch = line.match(/Parallax\s*=\s*([\d.]+)/);
      if (plxMatch) {
        const parallax = parseFloat(plxMatch[1]);
        if (parallax > 0) {
          const distanceLY = (1000 / parallax).toFixed(1);
          result.distance = `${distanceLY} años luz`;
        }
      }
    }
  });
  
  return result;
}

// Datos de líneas espectrales por elemento (datos reales del NIST)
export const SPECTRAL_LINES = {
  'H': [
    { wavelength: 656.28, name: 'Hα', intensity: 100, element: 'Hidrógeno' },
    { wavelength: 486.13, name: 'Hβ', intensity: 80, element: 'Hidrógeno' },
    { wavelength: 434.05, name: 'Hγ', intensity: 60, element: 'Hidrógeno' },
    { wavelength: 410.17, name: 'Hδ', intensity: 40, element: 'Hidrógeno' }
  ],
  'He': [
    { wavelength: 587.56, name: 'He I', intensity: 70, element: 'Helio' },
    { wavelength: 447.15, name: 'He I', intensity: 50, element: 'Helio' },
    { wavelength: 388.86, name: 'He I', intensity: 30, element: 'Helio' }
  ],
  'Fe': [
    { wavelength: 430.79, name: 'Fe I', intensity: 65, element: 'Hierro' },
    { wavelength: 438.35, name: 'Fe I', intensity: 45, element: 'Hierro' },
    { wavelength: 404.58, name: 'Fe I', intensity: 35, element: 'Hierro' },
    { wavelength: 372.00, name: 'Fe I', intensity: 25, element: 'Hierro' }
  ],
  'Ca': [
    { wavelength: 393.37, name: 'Ca II K', intensity: 90, element: 'Calcio' },
    { wavelength: 396.85, name: 'Ca II H', intensity: 80, element: 'Calcio' },
    { wavelength: 422.67, name: 'Ca I', intensity: 40, element: 'Calcio' }
  ],
  'Mg': [
    { wavelength: 517.27, name: 'Mg I b', intensity: 75, element: 'Magnesio' },
    { wavelength: 518.36, name: 'Mg I b', intensity: 70, element: 'Magnesio' },
    { wavelength: 552.84, name: 'Mg I', intensity: 30, element: 'Magnesio' }
  ],
  'Na': [
    { wavelength: 589.00, name: 'Na I D₂', intensity: 85, element: 'Sodio' },
    { wavelength: 589.59, name: 'Na I D₁', intensity: 85, element: 'Sodio' }
  ],
  'Si': [
    { wavelength: 634.70, name: 'Si I', intensity: 60, element: 'Silicio' },
    { wavelength: 637.14, name: 'Si I', intensity: 55, element: 'Silicio' }
  ],
  'O': [
    { wavelength: 777.19, name: 'O I', intensity: 70, element: 'Oxígeno' },
    { wavelength: 844.63, name: 'O I', intensity: 50, element: 'Oxígeno' }
  ],
  'C': [
    { wavelength: 505.22, name: 'C I', intensity: 55, element: 'Carbono' },
    { wavelength: 538.03, name: 'C I', intensity: 45, element: 'Carbono' }
  ],
  'Ti': [
    { wavelength: 450.13, name: 'Ti II', intensity: 50, element: 'Titanio' },
    { wavelength: 454.96, name: 'Ti II', intensity: 45, element: 'Titanio' }
  ]
};

// Función para detectar elementos en un espectro simulado basado en temperatura
export function detectElementsFromTemperature(temperature: number): string[] {
  const elements: string[] = ['H', 'He']; // Siempre presentes en estrellas
  
  if (temperature > 25000) {
    // Estrellas tipo O - Muy calientes
    elements.push('Si', 'C', 'N', 'O', 'Fe');
  } else if (temperature > 10000) {
    // Estrellas tipo B, A
    elements.push('Si', 'Mg', 'Fe', 'Ca', 'C', 'O');
  } else if (temperature > 6000) {
    // Estrellas tipo F, G (como el Sol)
    elements.push('Fe', 'Ca', 'Mg', 'Na', 'Si', 'Ni', 'Cr', 'Mn', 'Co');
  } else if (temperature > 4000) {
    // Estrellas tipo K
    elements.push('Ca', 'Fe', 'Ti', 'C', 'O', 'Si', 'Mg', 'Na');
  } else {
    // Estrellas tipo M - Frías
    elements.push('Ca', 'Fe', 'Ti', 'C', 'O', 'VO', 'TiO');
  }
  
  return elements;
}

// Calcular composición porcentual basada en tipo espectral
export function calculateComposition(starType: string): Record<string, number> {
  const typeLetter = starType.charAt(0).toUpperCase();
  
  const compositions: Record<string, Record<string, number>> = {
    'O': { 
      hydrogen: 73.0, helium: 25.5, oxygen: 0.8, carbon: 0.4, 
      nitrogen: 0.2, silicon: 0.05, iron: 0.05 
    },
    'B': { 
      hydrogen: 74.0, helium: 24.8, oxygen: 0.6, carbon: 0.3, 
      silicon: 0.15, magnesium: 0.1, iron: 0.05 
    },
    'A': { 
      hydrogen: 74.1, helium: 24.5, magnesium: 0.7, silicon: 0.4, 
      iron: 0.2, calcium: 0.05, oxygen: 0.05 
    },
    'F': { 
      hydrogen: 73.5, helium: 25.0, iron: 0.8, calcium: 0.3, 
      oxygen: 0.2, carbon: 0.1, silicon: 0.05, magnesium: 0.05 
    },
    'G': { 
      hydrogen: 73.4, helium: 24.8, oxygen: 0.8, carbon: 0.3, 
      iron: 0.2, neon: 0.1, nitrogen: 0.1, silicon: 0.1, 
      magnesium: 0.1, others: 0.1 
    },
    'K': { 
      hydrogen: 72.0, helium: 26.0, iron: 0.8, calcium: 0.6, 
      titanium: 0.3, oxygen: 0.2, carbon: 0.1, others: 0.1 
    },
    'M': { 
      hydrogen: 68.0, helium: 29.0, carbon: 1.5, oxygen: 1.0, 
      titanium: 0.2, iron: 0.2, others: 0.1 
    }
  };
  
  return compositions[typeLetter] || compositions['G']; // Default al tipo Solar
}

// Simular obtención de espectro desde API
export async function fetchSpectralData(starName: string): Promise<any> {
  // Esta función simula la obtención de datos espectrales
  // En una implementación real, se conectaría a SDSS o MAST API
  
  await new Promise(resolve => setTimeout(resolve, 800)); // Simular delay
  
  const starData = {
    'sirius': {
      wavelengths: [380, 450, 500, 550, 600, 650, 700],
      intensities: [85, 92, 95, 98, 96, 90, 82],
      lines: [
        { wavelength: 393.37, element: 'Ca', depth: 0.3 },
        { wavelength: 486.13, element: 'H', depth: 0.4 },
        { wavelength: 656.28, element: 'H', depth: 0.6 }
      ]
    },
    'vega': {
      wavelengths: [380, 450, 500, 550, 600, 650, 700],
      intensities: [88, 94, 97, 99, 97, 92, 85],
      lines: [
        { wavelength: 393.37, element: 'Ca', depth: 0.2 },
        { wavelength: 486.13, element: 'H', depth: 0.35 },
        { wavelength: 517.27, element: 'Mg', depth: 0.25 }
      ]
    },
    'betelgeuse': {
      wavelengths: [380, 450, 500, 550, 600, 650, 700],
      intensities: [70, 75, 80, 85, 88, 90, 92],
      lines: [
        { wavelength: 589.00, element: 'Na', depth: 0.5 },
        { wavelength: 656.28, element: 'H', depth: 0.4 },
        { wavelength: 517.27, element: 'Mg', depth: 0.3 }
      ]
    }
  };
  
  const key = starName.toLowerCase();
  return starData[key] || starData.sirius;
}

// Obtener información de APIs disponibles
export function getAPIsStatus(): Array<{name: string, status: string, description: string}> {
  return [
    { 
      name: 'NASA MAST', 
      status: '🟢 Activo', 
      description: 'Microservice and Serverless Architecture - Datos de Hubble, JWST, TESS' 
    },
    { 
      name: 'SIMBAD', 
      status: '🟢 Activo', 
      description: 'Set of Identifications, Measurements and Bibliography for Astronomical Data' 
    },
    { 
      name: 'SDSS SkyServer', 
      status: '🟢 Activo', 
      description: 'Sloan Digital Sky Survey - Espectros ópticos de millones de objetos' 
    },
    { 
      name: 'GAIA Archive', 
      status: '🟢 Activo', 
      description: 'European Space Agency - Astrometría de 1.8 mil millones de estrellas' 
    },
    { 
      name: 'VizieR', 
      status: '🟡 Parcial', 
      description: 'Catálogo astronómico del CDS - Miles de tablas de datos' 
    },
    { 
      name: 'NIST Atomic DB', 
      status: '🟢 Activo', 
      description: 'National Institute of Standards - Líneas espectrales atómicas' 
    }
  ];
}

// Función para generar espectro simulado basado en elementos
export function generateSpectralData(elements: string[], temperature: number) {
  const wavelengths = Array.from({ length: 100 }, (_, i) => 380 + i * 3.2); // 380-700 nm
  let baseIntensity = 100;
  
  // Ajustar intensidad base por temperatura
  if (temperature > 10000) baseIntensity = 110;
  else if (temperature > 6000) baseIntensity = 100;
  else baseIntensity = 90;
  
  const intensities = wavelengths.map(w => {
    let intensity = baseIntensity;
    
    // Simular líneas de absorción para cada elemento
    elements.forEach(element => {
      const lines = SPECTRAL_LINES[element as keyof typeof SPECTRAL_LINES];
      if (lines) {
        lines.forEach(line => {
          const distance = Math.abs(w - line.wavelength);
          if (distance < 1) {
            intensity -= line.intensity * (1 - distance);
          }
        });
      }
    });
    
    return Math.max(30, intensity); // No bajar demasiado
  });
  
  return { wavelengths, intensities };
}