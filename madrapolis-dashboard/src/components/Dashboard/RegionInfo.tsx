import { useGameStore } from "@/store/gameStore";

// src/components/Dashboard/RegionInfo.tsx
export const RegionInfo: React.FC = () => {
    const selectedRegion = useGameStore(state => state.selectedRegion);
    const regions = useGameStore(state => state.regions);
  
    if (!selectedRegion || !regions[selectedRegion]) return null;
  
    const region = regions[selectedRegion];
    
    return (
      <div className="p-4 bg-gray-700 rounded-lg">
        <h2 className="text-xl font-bold mb-2">{region.name}</h2>
        <div className="grid gap-2">
          <div>Type: {region.type.replace('_', ' ')}</div>
          <div>Capital: {region.capital || 'N/A'}</div>
          <div>Influence: {region.influenceLevel}%</div>
        </div>
      </div>
    );
  };