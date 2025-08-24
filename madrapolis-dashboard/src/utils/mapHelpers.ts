// src/utils/mapHelpers.ts
import * as L from 'leaflet';

export const getBounds = (geometry: GeoJSON.Polygon): L.LatLngBounds => {
  const coords = geometry.coordinates[0];
  const points = coords.map(([lng, lat]) => L.latLng(lat, lng));
  return L.latLngBounds(points);
};
export const getInfluenceColor = (level: number): string => {
  const colors: [number, string][] = [
    [0, '#ff0000'],
    [25, '#ff7f00'],
    [50, '#ffff00'],
    [75, '#00ff00'],
    [100, '#0000ff']
  ];
  
  for (let i = 1; i < colors.length; i++) {
    if (level <= colors[i][0]) {
      return interpolateRGB(colors[i-1][1], colors[i][1], 
        (level - colors[i-1][0]) / (colors[i][0] - colors[i-1][0]));
    }
  }
  return colors[colors.length-1][1];
};

const interpolateRGB = (color1: string, color2: string, factor: number): string => {
  const rgb1 = hexToRGB(color1);
  const rgb2 = hexToRGB(color2);
  const result = rgb1.map((val, i) => 
    Math.round(val * (1 - factor) + rgb2[i] * factor)
  );
  return `rgb(${result.join(',')})`;
};

const hexToRGB = (hex: string): number[] => {
  const rgb = hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
  return rgb ? [
    parseInt(rgb[1], 16),
    parseInt(rgb[2], 16),
    parseInt(rgb[3], 16)
  ] : [0, 0, 0];
};