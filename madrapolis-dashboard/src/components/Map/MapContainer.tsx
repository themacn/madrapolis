import React from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import { LatLngTuple } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { HistoricalOverlay } from './HistoricalOverlay';
import { CharacterMarkers } from './CharacterMarkers';
import { MapControls } from './MapControls';
import { RegionInteractions } from './RegionInteractions';
import { MapEventHandlers } from './MapEventHandlers';

const INITIAL_VIEW: { center: LatLngTuple; zoom: number } = {
  center: [13.0827, 80.2707], // Madras (Chennai)
  zoom: 6
};

export const GameMap: React.FC = () => {
    return (
      <MapContainer
        center={INITIAL_VIEW.center}
        zoom={INITIAL_VIEW.zoom}
        className="w-full h-full relative dark:filter dark:invert-[0.8]"
        zoomControl={false}
      >
        <MapEventHandlers />
        <TileLayer 
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="map-tiles-sepia"
        />
        <MapControls />
        <RegionInteractions />
        <HistoricalOverlay />
        <CharacterMarkers />
      </MapContainer>
    );
  };