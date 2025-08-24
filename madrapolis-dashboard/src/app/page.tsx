'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { Dashboard } from '@/components/Dashboard';
import { ErrorBoundary } from '@/components/ErrorBoundary';

export default function Home() {
  const [playerName, setPlayerName] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);
  const { initializeGame } = useGameStore();

  const handleStartGame = async () => {
    if (playerName.trim()) {
      await initializeGame(playerName);
      setIsInitialized(true);
    }
  };

  if (isInitialized) {
    return (
      <ErrorBoundary>
        <Dashboard />
      </ErrorBoundary>
    );
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center">
      <Image 
        src="/megalopolis.jpg" 
        alt="Megalopolis Background" 
        fill
        quality={90}
        priority
        style={{ objectFit: 'cover', zIndex: -1 }}
        className="absolute inset-0"
      />
      <div className="relative z-10 p-8 rounded-lg shadow-2xl bg-black/50 w-96 text-white">
        <h1 className="text-2xl font-bold mb-6 text-white">
          Welcome to Madrapolis
        </h1>
        <input 
          type="text"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          placeholder="Enter your name"
          className="w-full p-2 border rounded mb-4 bg-gray-800 text-white"
        />
        <button 
          onClick={handleStartGame}
          disabled={!playerName.trim()}
          className="w-full p-2 rounded bg-blue-600 hover:bg-blue-700 
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Start Adventure
        </button>
      </div>
    </div>
  );
}