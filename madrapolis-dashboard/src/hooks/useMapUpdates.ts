// src/hooks/useMapUpdates.ts
import { useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';

export const useMapUpdates = (intervalMs: number = 60000) => {
  const updateLocations = useGameStore(state => state.updateCharacterLocations);
  const updateInfluence = useGameStore(state => state.updateRegionInfluence);

  useEffect(() => {
    const interval = setInterval(() => {
      updateLocations();
      updateInfluence();
    }, intervalMs);

    return () => clearInterval(interval);
  }, [updateLocations, updateInfluence, intervalMs]);
};