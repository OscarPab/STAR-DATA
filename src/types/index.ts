export interface StarData {
  id: string;
  name: string;
  type: string;
  temperature: string;
  magnitude: number;
  distance: string;
  elements: string[];
  spectralData?: {
    [key: string]: number;
  };
  description?: string;
  imageUrl?: string;
  apisUsed?: string[];
}

export interface SpectralLine {
  element: string;
  wavelength: number;
  intensity: number;
  description: string;
}

export interface APIConfig {
  name: string;
  url: string;
  description: string;
  status: 'active' | 'inactive';
}

export interface SearchResult {
  success: boolean;
  data: StarData | null;
  message: string;
  timestamp: string;
}