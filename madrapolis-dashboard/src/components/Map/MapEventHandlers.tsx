import { useGameStore } from "@/store/gameStore";
import { useEffect } from "react";
import { useMap } from "react-leaflet";

export const MapEventHandlers: React.FC = () => {
    const map = useMap();
    
    useEffect(() => {
      const handleZoomEnd = () => {
        const zoom = map.getZoom();
        useGameStore.setState({ currentZoom: zoom });
      };
      
      map.on('zoomend', handleZoomEnd);
      return () => {
        map.off('zoomend', handleZoomEnd);
      };
    }, [map]);
  
    return null;
  };