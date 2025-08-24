// src/components/Dashboard/index.tsx
import { GameMap } from '../Map/MapContainer';
import { MissionTracker } from './MissionTracker';
import { CharacterRoster } from './CharacterRoster';
import { ResourcePanel } from './ResourcePanel';
import { useGameStore } from '@/store/gameStore';

export const Dashboard: React.FC = () => {
  const { loading } = useGameStore();

  if (loading.session) return <LoadingOverlay />;

  return (
    <div className="grid grid-cols-1 md:grid-cols-[250px_1fr_300px] h-screen 
      bg-dark text-dark-text-primary dark">
         <CharacterRoster />
      <main className="relative">
        <GameMap />
      </main>
      <div className="flex flex-col">
        <MissionTracker />
        <ResourcePanel />
      </div>
    </div>
  );
};

const LoadingOverlay: React.FC = () => (
  <div className="fixed inset-0 bg-loading-overlay flex items-center justify-center z-50">
    <div className="animate-pulse-slow text-white text-2xl">
      Loading Dravidian Territories...
    </div>
  </div>
);