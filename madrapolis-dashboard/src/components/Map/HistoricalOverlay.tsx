import React from 'react';
import { GeoJSON } from 'react-leaflet';
import { madrasPresidencyGeoJSON } from '@/data/boundaries';
import { useGameStore } from '@/store/gameStore';
import { getInfluenceColor } from '@/utils/mapHelpers';

export const HistoricalOverlay: React.FC = () => {
  return (
    <GeoJSON 
      data={madrasPresidencyGeoJSON}
      style={(feature) => ({
        fillColor: getInfluenceColor(feature?.properties?.influenceLevel || 0),
        fillOpacity: 0.3,
        color: '#FF0000',
        weight: 2
      })}
      onEachFeature={(feature, layer) => {
        layer.on({
          click: () => {
            if (feature.properties?.id) {
              useGameStore.setState({ selectedRegion: feature.properties.id });
            }
          }
        });
      }}
    />
  );
};