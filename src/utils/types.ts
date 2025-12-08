export interface StarData {
  id: string;
  name: string;
  type: string;
  temperature: string;
  magnitude: number;
  distance: string;
  elements: string[];
  spectralData: Record<string, number>;
  description: string;
  apisUsed: string[];
  coordinates?: string;
  source: string;
  
  // Campos adicionales para compatibilidad con la base de datos
  constellation?: string;
  mass?: string;
  radius?: string;
  luminosity?: string;
  age?: string;
  spectralClass?: 'O' | 'B' | 'A' | 'F' | 'G' | 'K' | 'M';
  evolutionStage?: 'main-sequence' | 'giant' | 'supergiant' | 'white-dwarf' | 'subgiant';
  bayerName?: string;
  commonName?: string;
}
