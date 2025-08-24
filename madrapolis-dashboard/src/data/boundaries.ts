// src/components/Map/boundaries.ts
export const madrasPresidencyGeoJSON: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: {
          id: 'madras_presidency',
          name: 'Madras Presidency',
          type: 'british_territory'
        },
        geometry: {
          type: 'Polygon',
          coordinates: [[
            [80.2707, 13.0827], // Madras
            [77.5946, 12.9716], // Bangalore
            [78.4867, 17.3850], // Hyderabad
            // Add more coordinates to form complete boundary
          ]]
        }
      }
      // Add more regions
    ]
  };