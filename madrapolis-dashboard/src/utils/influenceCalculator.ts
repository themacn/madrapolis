// src/utils/influenceCalculator.ts
import { Region, NPC } from '@/types';

export const calculateRegionalInfluence = (region: Region, npcs: NPC[]): number => {
  const npcsInRegion = npcs.filter(npc => 
    npc.current_location === region.capital || 
    npc.faction === region.name
  );

  const baseInfluence = npcsInRegion.reduce((total, npc) => {
    const factionBonus = npc.faction === region.name ? 2 : 1;
    const socialClassMultiplier = getSocialClassMultiplier(npc.social_class);
    return total + (10 * factionBonus * socialClassMultiplier);
  }, 0);

  return Math.min(100, Math.max(0, baseInfluence));
};

const getSocialClassMultiplier = (socialClass?: string): number => {
  switch(socialClass?.toLowerCase()) {
    case 'elite': return 2.0;
    case 'upper': return 1.5;
    case 'middle': return 1.0;
    case 'lower': return 0.5;
    default: return 1.0;
  }
};