// src/components/Dashboard/MissionTracker.tsx
import { useGameStore } from '@/store/gameStore';
import { motion } from 'framer-motion';
import { Target, Check } from 'lucide-react';

export const MissionTracker: React.FC = () => {
  const { missions, completeMission } = useGameStore();

  return (
    <div className="bg-dark-surface p-4 space-y-4 overflow-y-auto">
      <h2 className="text-xl font-bold text-dark-text-primary">
        Mission Objectives
      </h2>
      {missions.map(mission => (
        <motion.div 
          key={mission.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-dark-elevated shadow-dark-panel rounded-lg p-4 
            text-dark-text-secondary"
        >
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center space-x-2">
              <Target 
                className={
                  mission.status === 'completed' 
                    ? 'text-green-600' 
                    : 'text-colonial-accent'
                } 
              />
              <h3 className="font-colonial font-semibold">{mission.title}</h3>
            </div>
            {mission.status !== 'completed' && (
              <button 
                onClick={() => completeMission(mission.id)}
                className="hover:bg-green-100 p-1 rounded-full transition"
              >
                <Check className="text-green-600" />
              </button>
            )}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${mission.progress_percentage}%` }}
              transition={{ duration: 0.5 }}
              className="bg-colonial-secondary h-2.5 rounded-full"
            />
          </div>
          <p className="text-xs text-colonial-accent/70">
            {mission.progress_percentage}% Complete
          </p>
        </motion.div>
      ))}
    </div>
  );
};