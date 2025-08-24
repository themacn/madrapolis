interface LocationCache {
    [key: string]: [number, number];
  }
  
  const locationCache: LocationCache = {};
  
  const cityCoordinates: Record<string, [number, number]> = {
    'Madras': [13.0827, 80.2707],
    'Bangalore': [12.9716, 77.5946],
    'Hyderabad': [17.3850, 78.4867],
    'Mysore': [12.2958, 76.6394],
    'Vizagapatam': [17.6868, 83.2185],
    // Add more cities
  };
  
  export const getLocationCoordinates = (location: string): [number, number] | null => {
    if (locationCache[location]) {
      return locationCache[location];
    }
    
    const coordinates = cityCoordinates[location];
    if (coordinates) {
      locationCache[location] = coordinates;
      return coordinates;
    }
    
    return null;
  };