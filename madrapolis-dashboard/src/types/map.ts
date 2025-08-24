export interface Region {
    id: string;
    name: string;
    type: 'british_territory' | 'princely_state' | 'french_territory';
    boundaries: GeoJSON.Polygon;
    capital?: string;
    influenceLevel: number;
  }
  
  export interface MapState {
    regions: Record<string, Region>;
    characterLocations: Record<string, [number, number]>;
    selectedRegion: string | null;
    viewBounds: [[number, number], [number, number]];
  }