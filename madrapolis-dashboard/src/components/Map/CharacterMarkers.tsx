import React from 'react';
import { Marker, Popup } from 'react-leaflet';
import { useGameStore } from '@/store/gameStore';
import { icon } from 'leaflet';
import { MapPin } from 'lucide-react';

const characterIcon = icon({
  iconUrl: `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="red" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      ${MapPin.toString()}
    </svg>`
  )}`,
  iconSize: [25, 25]
});

export const CharacterMarkers: React.FC = () => {
    const { characterLocations, npcs } = useGameStore();
    
    return (
      <>
        {Object.entries(characterLocations).map(([id, position]) => {
          const character = npcs.find(npc => npc.id === id);
          if (!character || !position) return null;
          
          return (
            <Marker 
              key={id}
              position={position as [number, number]}
              icon={characterIcon}
            >
              <Popup>
                <h3>{character.name}</h3>
                <p>{character.current_location}</p>
              </Popup>
            </Marker>
          );
        })}
      </>
    );
  };