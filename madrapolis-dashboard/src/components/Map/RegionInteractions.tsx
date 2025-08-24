import React from 'react';
import { useMap } from 'react-leaflet';
import { useGameStore } from '@/store/gameStore';
import { getBounds } from '@/utils/mapHelpers';

export // src/components/Map/RegionInteractions.tsx
const RegionInteractions: React.FC = () => {
  const map = useMap();
  const { selectedRegion, regions } = useGameStore();

  React.useEffect(() => {
    if (selectedRegion && regions[selectedRegion]) {
      const bounds = getBounds(regions[selectedRegion].boundaries);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [selectedRegion, regions, map]);

  return null;
};