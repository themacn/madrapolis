// src/components/Dashboard/CharacterRoster.tsx
import { useGameStore } from '@/store/gameStore';
import { motion } from 'framer-motion';
import { User, MapPin } from 'lucide-react';

export const CharacterRoster: React.FC = () => {
  const { npcs, selectedCharacter, setSelectedCharacter } = useGameStore();

  return (
    <aside className="bg-colonial-primary/10 p-4 overflow-y-auto space-y-2 md:block hidden">
      <h2 className="text-xl font-colonial font-bold mb-4 text-colonial-accent">
        Character Network
      </h2>
      {npcs.map(npc => (
        <motion.div 
          key={npc.id}
          layoutId={`character-${npc.id}`}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`
            p-3 rounded-lg cursor-pointer transition-all duration-300
            ${selectedCharacter === npc.id 
              ? 'bg-colonial-secondary/20 ring-2 ring-colonial-secondary' 
              : 'hover:bg-colonial-secondary/10'}
          `}
          onClick={() => setSelectedCharacter(npc.id)}
        >
          <div className="flex items-center space-x-3">
            <User className="text-colonial-accent" />
            <div>
              <h3 className="font-colonial font-semibold">{npc.name}</h3>
              <p className="text-sm text-colonial-accent/70">{npc.occupation}</p>
            </div>
            {npc.current_location && (
              <MapPin className="ml-auto text-colonial-accent/50" size={16} />
            )}
          </div>
        </motion.div>
      ))}
    </aside>
  );
};