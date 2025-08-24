import { LayersControl, ScaleControl } from 'react-leaflet';
import { HistoricalOverlay } from './HistoricalOverlay';
import { CharacterMarkers } from './CharacterMarkers';

export const MapControls: React.FC = () => (
  <>
    <LayersControl position="topright">
      <LayersControl.Overlay name="Historical Boundaries" checked>
        <HistoricalOverlay />
      </LayersControl.Overlay>
      <LayersControl.Overlay name="Characters" checked>
        <CharacterMarkers />
      </LayersControl.Overlay>
    </LayersControl>
    <ScaleControl position="bottomleft" />
  </>
);